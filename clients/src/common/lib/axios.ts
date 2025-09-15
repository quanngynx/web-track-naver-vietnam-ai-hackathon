import axios, {
	type AxiosRequestConfig,
	type AxiosInstance,
	type AxiosResponse,
	type RawAxiosRequestConfig,
	type InternalAxiosRequestConfig,
	AxiosError,
} from 'axios';
import qs from 'qs';
import { BASE_URL_SERVER } from '../venv';
import { isTokenExpired } from '../utils/is-token-expired';

interface CustomAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

interface AuthStore {
	getState: () => {
		getToken: () => Promise<string | null>;
		removeToken: () => Promise<void>;
		refreshAccessToken: () => Promise<string>;
	};
}

export const opionsConfig: AxiosRequestConfig = {
	headers: {
		// 'user-agent': navigator.userAgent
	},
};

export abstract class BaseApi {
	readonly #instance: AxiosInstance;
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	private authStore: any = null;

	constructor(config?: RawAxiosRequestConfig) {
		this.#instance = axios.create({
			baseURL: BASE_URL_SERVER,
			timeout: 15_000,
			maxRedirects: 5,
			paramsSerializer: {
			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			serialize: (value: Record<string, any>) =>
				qs.stringify(value, { arrayFormat: 'comma' }),
			},
			...config,
		});

		this.#instance.interceptors.request.use(
			async (config) => this.handleConfigInterceptorsRequest(config),
			(error) => this.handleConfigInterceptorsErrorRequest(error),
		);

		// Response interceptor to handle token refresh and common errors
		this.#instance.interceptors.response.use(
			(response) => this.handleConfigInterceptorsResponse(response),
			async (error) => this.handleConfigInterceptorsErrorResponse(error),
		);
	}

	/**
	 * Set the auth store for token management
	 * @param {AuthStore} store The auth store instance
	 */
	public setAuthStore(store: AuthStore): void {
		this.authStore = store;
	}

	/**
	 * Only use this if none of this class implementations (very rare)
	 * does not meet your demand.
	 * @returns {AxiosInstance} instance of Axios
	 */
	protected get Instance(): AxiosInstance {
		return this.#instance;
	}

	/**
	 * HTTP Get Method
	 * @param {string} url Resource URL
	 * @param {string} accessToken Access token
	 * @param {RawAxiosRequestConfig} config Additional request configurations
	 * @returns {Promise<AxiosResponse<T> | null>} Result of T
	 */
	protected async tryGet<T>(
		url: string,
		accessToken?: string,
		config?: RawAxiosRequestConfig,
	): Promise<T | null> {
		let actualConfig: RawAxiosRequestConfig | undefined;

		if (accessToken !== undefined) {
			actualConfig = {
				...config,
				headers: {
					Authorization: `Bearer ${accessToken}`,
				},
			};
		} else {
			actualConfig = config;
		}

		const response: AxiosResponse<T> = await this.#instance.get<T>(
			url,
			actualConfig,
		);

		if (response === null) return null;
		return response.data;
	}

	/**
	 * HTTP Post Method for JSON and FormData body
	 * @param {string} url Resource URL
	 * @param {TBody} data Data for posting
	 * @param {string} accessToken Access token
	 * @param {RawAxiosRequestConfig} config Additional request configurations
	 * @returns {Promise<AxiosResponse<TReturn> | null>} Result of T
	 */
	protected async tryPost<TReturn, TBody = undefined>(
		url: string,
		data: TBody,
		accessToken?: string,
		config?: RawAxiosRequestConfig,
	): Promise<TReturn | null> {
		const actualConfig: RawAxiosRequestConfig | undefined =
			this.getRequestConfig(accessToken, config);

		const response: AxiosResponse<TReturn> =
			data instanceof FormData
				? await this.#instance.postForm<TReturn>(url, data, actualConfig)
				: await this.#instance.post<TReturn>(url, data, actualConfig);

		if (response === null) return null;
		return response.data;
	}

	/**
	 * HTTP Patch Method for JSON and FormData body
	 * @param {string} url Resource URL
	 * @param {TBody} data Data for patching
	 * @param {string} accessToken Access token
	 * @param {RawAxiosRequestConfig} config Additional request configurations
	 * @returns {Promise<AxiosResponse<TReturn> | null>} Result of T
	 */
	protected async tryPatch<TReturn, TBody = undefined>(
		url: string,
		data: TBody,
		accessToken?: string,
		config?: RawAxiosRequestConfig,
	): Promise<TReturn | null> {
		const actualConfig: RawAxiosRequestConfig | undefined =
			this.getRequestConfig(accessToken, config);

		const response: AxiosResponse<TReturn> =
			data instanceof FormData
				? await this.#instance.patchForm<TReturn>(url, data, actualConfig)
				: await this.#instance.patch<TReturn>(url, data, actualConfig);

		if (response === null) return null;
		return response.data;
	}

	/**
	 * HTTP Put Method for JSON and FormData body
	 * @param {string} url Resource URL
	 * @param {TBody} data Data for patching
	 * @param {string} accessToken Access token
	 * @param {RawAxiosRequestConfig} config Additional request configurations
	 * @returns {Promise<AxiosResponse<TReturn> | null>} Result of T
	 */
	protected async tryPut<TReturn, TBody = undefined>(
		url: string,
		data: TBody,
		accessToken?: string,
		config?: RawAxiosRequestConfig,
	): Promise<TReturn | null> {
		const actualConfig: RawAxiosRequestConfig | undefined =
			this.getRequestConfig(accessToken, config);

		const response: AxiosResponse<TReturn> =
			data instanceof FormData
				? await this.#instance.putForm<TReturn>(url, data, actualConfig)
				: await this.#instance.put<TReturn>(url, data, actualConfig);

		if (response === null) return null;
		return response.data;
	}

	/**
	 * HTTP Delete Method
	 * @param {string} url Resource URL
	 * @returns {Promise<TReturn | null>} Result of T if successful, null otherwise
	 */
	protected async tryDelete<TReturn>(url: string): Promise<TReturn | null> {
		const response: AxiosResponse<TReturn> =
			await this.#instance.delete<TReturn>(url);
		if (response === null) return null;
		return response.data;
	}

	/**
	 * Return the request config, with the given access token added to the headers.
	 * If no access token is given, just return the config.
	 * @param {string | undefined} accessToken The access token to add to the headers
	 * @param {RawAxiosRequestConfig<any> | undefined} config The request config to modify
	 * @returns {RawAxiosRequestConfig | undefined} The modified request config
	 */
	private getRequestConfig(
		accessToken: string | undefined,
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		config: RawAxiosRequestConfig<any> | undefined,
	): RawAxiosRequestConfig | undefined {
		if (accessToken !== undefined) {
			return {
				...config,
				headers: {
					Authorization: `Bearer ${accessToken}`,
				},
			};
		}

		return config;
	}

	/**
	 * Request interceptor that adds the authentication token to the request headers if available.
	 * If the token is expired, it logs out the user and redirects to the login page.
	 * If no token is available, it still proceeds with the request, leaving it up to the server
	 * to return 401 if authentication is required.
	 * @param config The request configuration
	 * @returns The modified request configuration or a rejected promise if the token is expired
	 */
	private async handleConfigInterceptorsRequest(
		config: InternalAxiosRequestConfig,
	) {
		if (!this.authStore) {
			// If no auth store is set, proceed without authentication
			return config;
		}

		const { getToken, removeToken } = this.authStore.getState();
		const token = await getToken();

		if (token) {
			if (isTokenExpired(token)) {
				console.log('Token expired before request, logging out...');
				await removeToken(); // This now updates the auth state
				window.location.href = '/login';
				return Promise.reject(new Error('Token expired'));
			}

			config.headers.Authorization = `Bearer ${token}`;
		} else {
			// If no token is available, still proceed with the request
			// The server will return 401 if authentication is required
			console.log('No authentication token available for request:', config.url);
		}
		return config;
	}

	/**
	 * Handles any errors that occur in the request interceptor.
	 * Currently, just logs the error to the console and re-throws it.
	 * @param {AxiosError} error The error that occurred
	 * @returns {Promise<never>} A rejected promise with the error
	 */
	private async handleConfigInterceptorsErrorRequest(error: AxiosError): Promise<never> {
		console.log('Request interceptor error:', error);
		return Promise.reject(error);
	}

	/**
	 * Handles any successful responses in the response interceptor.
	 * Currently, just logs the response to the console and returns it.
	 * @param {AxiosResponse} response The successful response
	 * @returns {Promise<AxiosResponse>} The original response
	 */
	private async handleConfigInterceptorsResponse(response: AxiosResponse): Promise<AxiosResponse> {
		console.log('API Response:', response.status, response.config.url);
		if (response && response.data) {
			return response;
		}
		return response;
	}

	/**
	 * Handles any errors that occur in the response interceptor.
	 * Currently, it handles 401 Unauthorized responses by attempting to refresh the access token.
	 * If the refresh fails, it logs out the user and redirects to the login page.
	 * If not a 401 Unauthorized response, it logs the error and re-throws it.
	 * @param {AxiosError} error The error that occurred
	 * @returns {Promise<never>} A rejected promise with the error
	 */
	private async handleConfigInterceptorsErrorResponse(error: AxiosError): Promise<never> {
		const originalRequest = error.config as CustomAxiosRequestConfig;

		// Handle 401 Unauthorized responses with token refresh
		if (error.response?.status === 401 && !originalRequest._retry) {
			// Skip refresh for auth endpoints to avoid infinite loops
			const isAuthEndpoint =
				originalRequest.url?.includes('/auth/login') ||
				originalRequest.url?.includes('/auth/refresh-token');

			if (isAuthEndpoint) {
				console.log(
					'Authentication failed on auth endpoint, redirecting to login...',
				);
				if (this.authStore) {
					const { removeToken } = this.authStore.getState();
					await removeToken();
				}
				window.location.href = '/login';
				return Promise.reject(new Error('Authentication failed'));
			}

			originalRequest._retry = true;

			if (this.authStore) {
				try {
					// Use the centralized refresh method from auth store
					const { refreshAccessToken } = this.authStore.getState();
					const newToken = await refreshAccessToken();

					// Update authorization header for the original request
					originalRequest.headers.Authorization = `Bearer ${newToken}`;

					// Retry the original request
					return this.#instance(originalRequest);
				} catch (refreshError) {
					console.error(
						'Token refresh failed in axios interceptor:',
						refreshError,
					);

					// Redirect to login (auth store already handled token cleanup)
					window.location.href = '/login';

					return Promise.reject(
						new Error('Session expired. Please login again.'),
					);
				}
			} else {
				// No auth store available, redirect to login
				window.location.href = '/login';
				return Promise.reject(new Error('Authentication required'));
			}
		}

		// Handle other errors
		const errorMessage =
			(error.response?.data as unknown as { message: string }).message ||
			error.message ||
			'An unexpected error occurred';

		return Promise.reject(new Error(errorMessage));
	}
}
