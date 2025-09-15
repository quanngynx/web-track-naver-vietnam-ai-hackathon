import Cookies from 'js-cookie';
import { authApi } from '../../components/features/auth/api';
import type { RegisterRequest } from '../../types/requests/auth/index';
import type { LoginResponse, RegisterResponse } from '../../types/responses/auth/index'; 

interface QueuedRequest {
	resolve: (value: string) => void;
	reject: (error: Error) => void;
}

interface TokenRefreshState {
	isRefreshing: boolean;
	failedQueue: QueuedRequest[];
}

const tokenRefreshState: TokenRefreshState = {
	isRefreshing: false,
	failedQueue: [],
};

export class AuthService {
	/**
	 * Checks if user is authenticated by checking for token in cookies
	 */
	static isAuthenticated(): boolean {
		const token = Cookies.get('token');
		return !!token;
	}

	/**
	 * Authenticates a user by logging in with their email and password
	 */
	static async login(email: string, password: string): Promise<{
		success: boolean;
		data?: LoginResponse;
		error?: string;
	}> {
		try {
			const response = await authApi.login({
				email,
				password,
			});
			
			if (!response) {
				return {
					success: false,
					error: 'Invalid email or password. Please try again.',
				};
			}
			
			const { accessToken } = response;
			TokenService.setToken(accessToken);
			console.log('Login successful, token set in cookies:', accessToken);
			
			return {
				success: true,
				data: response,
			};
		} catch (error) {
			return {
				success: false,
				error: 'An unexpected error occurred. Please try again.' +
					(error instanceof Error ? `: ${error.message}` : ''),
			};
		}
	}

	/**
	 * Registers a new user
	 */
	static async register(data: RegisterRequest): Promise<{
		success: boolean;
		data?: RegisterResponse;
		error?: string;
	}> {
		try {
			const response = await authApi.register(data);
			
			if (response) {
				console.log('Registration successful:', response);
				return {
					success: true,
					data: response,
				};
			} else {
				return {
					success: false,
					error: 'Registration failed. Please try again.',
				};
			}
		} catch (error) {
			return {
				success: false,
				error: 'An unexpected error occurred during registration. Please try again.' +
					(error instanceof Error ? `: ${error.message}` : ''),
			};
		}
	}

	/**
	 * Logs out the current user by removing tokens
	 */
	static logout(): void {
		TokenService.removeAllTokens();
	}

	/**
	 * Initializes authentication state based on stored tokens
	 */
	static initializeAuth(): {
		isAuthenticated: boolean;
		hasToken: boolean;
	} {
		const token = Cookies.get('token');
		const isAuthenticated = !!token;
		
		if (isAuthenticated) {
			console.log('User is already authenticated');
		} else {
			console.log('User is not authenticated');
		}
		
		return {
			isAuthenticated,
			hasToken: !!token,
		};
	}
}

export class TokenService {
	static async getSessionId(): Promise<string | undefined> {
		return Cookies.get('sessionId');
	}

	static async getRefreshToken(): Promise<string | undefined> {
		return Cookies.get('refreshToken');
	}

	static async getToken(): Promise<string | undefined> {
		return Cookies.get('token');
	}

	/**
	 * Get both tokens as a pair
	 */
	static async getPairToken(): Promise<{
		refreshToken: string | undefined;
		token: string | undefined;
	}> {
		return {
			refreshToken: Cookies.get('refreshToken'),
			token: Cookies.get('token'),
		};
	}

	static setToken(accessToken: string): void {
		const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:'
		Cookies.set('token', accessToken, { expires: 7, path: '/', secure: isSecure });
	}

	/**
	 * Set all tokens in cookies
	 */
	static setTokens(
		accessToken: string,
		refreshToken: string,
		sessionId?: string,
	): void {
		const isSecure = typeof window !== 'undefined' && window.location.protocol === 'https:'
		const opts = { expires: 7, path: '/', secure: isSecure } as const
		Cookies.set('token', accessToken, opts);
		Cookies.set('refreshToken', refreshToken, opts);
		if (sessionId) {
			Cookies.set('sessionId', sessionId, opts);
		}
	}

	/**
	 * Remove session ID from cookies
	 */
	static async removeSessionId(): Promise<void> {
		Cookies.remove('sessionId');
	}

	static async removeRefreshToken(): Promise<void> {
		Cookies.remove('refreshToken');
	}

	static async removeToken(): Promise<void> {
		Cookies.remove('token');
	}

	static removeAllTokens(): void {
		Cookies.remove('token');
		Cookies.remove('refreshToken');
		Cookies.remove('sessionId');
	}
}

export class TokenRefreshService {
	static processQueue(error: Error | null, token: string): void {
		tokenRefreshState.failedQueue.forEach(({ resolve, reject }) => {
			if (error) {
				reject(error);
			} else {
				resolve(token);
			}
		});

		tokenRefreshState.failedQueue = [];
	}

	static async refreshAccessToken(): Promise<string> {
		// If already refreshing, queue this request
		if (tokenRefreshState.isRefreshing) {
			return new Promise((resolve, reject) => {
				tokenRefreshState.failedQueue.push({ resolve, reject });
			});
		}

		tokenRefreshState.isRefreshing = true;

		try {
			const refreshToken = await TokenService.getRefreshToken();

			if (!refreshToken) {
				throw new Error('No refresh token available');
			}

			console.log('Attempting to refresh token...');

			// TODO: Call refresh token API directly (avoid circular dependency)
			// const response = await axios.post(`${API_BASE_URL}/api/auth/refresh-token`, {
			//   refreshToken: refreshToken
			// });
			// const { data } = await authApi.refreshToken<RefreshTokenResponse>();
			const data = {
				data: {
					accessToken: '',
					refreshToken: '',
					sessionId: '',
				},
			};

			const {
				accessToken,
				refreshToken: newRefreshToken,
				sessionId,
			} = data.data;

			if (!accessToken || !newRefreshToken) {
				throw new Error('Invalid refresh token response');
			}

			// Ensure accessToken is a string
			const tokenString = String(accessToken);

			// Update tokens
			TokenService.setTokens(tokenString, newRefreshToken, sessionId);

			// Process queued requests
			TokenRefreshService.processQueue(null, tokenString);

			console.log('Token refreshed successfully');

			return tokenString;
		} catch (refreshError) {
			console.error('Token refresh failed:', refreshError);

			const error =
				refreshError instanceof Error
					? refreshError
					: new Error('Token refresh failed');

			// Process queued requests with error
			TokenRefreshService.processQueue(error, '');

			// Remove tokens
			TokenService.removeAllTokens();

			throw new Error('Session expired. Please login again.');
		} finally {
			tokenRefreshState.isRefreshing = false;
		}
	}
}
