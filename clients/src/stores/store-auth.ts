import { create } from 'zustand';
import { redirect } from 'react-router';
import { AuthService, TokenService, TokenRefreshService } from './services/service-auth';
import { setAuthStoreForApi } from '../components/features/auth/api';
import type { RegisterRequest } from '../types/requests/auth/index';

interface QueuedRequest {
	resolve: (value: string) => void;
	reject: (error: Error) => void;
}

export interface AuthState {
	isLoading: boolean;
	isAuthenticated: boolean;
	isInitialized: boolean;
	error: string | null;
	success: string | null;
	// Token refresh state
	isRefreshing: boolean;
	failedQueue: QueuedRequest[];
	initializeAuth: () => void;
	login: (email: string, password: string) => void;
	register: (data: RegisterRequest) => void;
	logout: () => void;
	getSessionId: () => Promise<string | undefined>;
	getRefreshToken: () => Promise<string | undefined>;
	getToken: () => Promise<string | undefined>;
	getPairToken: () => Promise<{
		refreshToken: string | undefined;
		token: string | undefined;
	}>;
	setTokens: (
		accessToken: string,
		refreshToken: string,
		sessionId?: string,
	) => void;
	removeSessionId: () => Promise<void>;
	removeRefreshToken: () => Promise<void>;
	removeToken: () => Promise<void>;
	processQueue: (error: Error | null, token: string) => void;
	refreshAccessToken: () => Promise<string>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
	isLoading: true, // Start with loading true
	isAuthenticated: false,
	isInitialized: false,
	error: null,
	success: null,
	// Token refresh state
	isRefreshing: false,
	failedQueue: [],

	/**
	 * Initializes the authentication state.
	 * If the user is already authenticated (i.e. tokens are stored in cookies),
	 * the state will be set to authenticated.
	 * If the user is not authenticated, the state will be set to not authenticated.
	 * This function is idempotent, i.e. multiple calls will not have any effect.
	 */
	initializeAuth: () => {
		// Prevent multiple initializations
		if (get().isInitialized) {
			return;
		}

		set({ isLoading: true });

		const { isAuthenticated } = AuthService.initializeAuth();

		set({
			isAuthenticated,
			isLoading: false,
			isInitialized: true,
			error: null,
			success: null,
		});
	},

	/**
	 * Authenticates a user by logging in with their email and password.
	 * If the authentication is successful, the user's authentication tokens
	 * will be stored in cookies and the state will be set to authenticated.
	 * If the authentication fails, the state will be set to not authenticated
	 * and an error message will be set.
	 * @param email The user's email address
	 * @param password The user's password
	 */
	login: async (email, password) => {
		set({
			isLoading: true,
			isAuthenticated: false,
			error: null,
			success: null,
		});

		const result = await AuthService.login(email, password);

		if (result.success) {
			set({
				isLoading: false,
				isAuthenticated: true,
				isInitialized: true,
				success: 'Login successful! Welcome back.',
				error: null,
			});
		} else {
			set({
				isLoading: false,
				success: null,
				error: result.error || 'Login failed. Please try again.',
			});
			redirect('/login?error=invalid-credentials');
		}
	},

	/**
	 * Registers a new user.
	 * If the registration is successful, the user will need to log in separately
	 * as registration doesn't automatically authenticate the user.
	 * If the registration fails, an error message will be set.
	 * @param data The registration data
	 * @return {Promise<void>}
	 */
	register: async (data): Promise<void> => {
		set({
			isLoading: true,
			isAuthenticated: false,
			error: null,
			success: null,
		});

		const result = await AuthService.register(data);

		if (result.success) {
			set({
				isLoading: false,
				isAuthenticated: true,
				isInitialized: true,
				success: 'Registration successful! Welcome to our community.',
				error: null,
			});
		} else {
			set({
				isLoading: false,
				success: null,
				error: result.error || 'Registration failed. Please try again.',
			});
		}
	},

	/**
	 * Logs out the current user.
	 * The user's authentication tokens will be removed from cookies
	 * and the state will be set to not authenticated.
	 * This function is idempotent, i.e. multiple calls will not have any effect.
	 * @return {void}
	 * */
	logout: (): void => {
		AuthService.logout();
		set({
			isLoading: false,
			isAuthenticated: false,
			isInitialized: true,
			error: null,
			success: null,
		});
	},

	// Token management methods - delegate to TokenService
	getSessionId: TokenService.getSessionId,
	getRefreshToken: TokenService.getRefreshToken,
	getToken: TokenService.getToken,
	getPairToken: TokenService.getPairToken,

	/**
	 * Helper function to set tokens in cookies
	 */
	setTokens: (
		accessToken: string,
		refreshToken: string,
		sessionId?: string,
	) => {
		TokenService.setTokens(accessToken, refreshToken, sessionId);
		// Update auth state
		set({ isAuthenticated: true, isInitialized: true });
	},

	removeSessionId: TokenService.removeSessionId,
	removeRefreshToken: TokenService.removeRefreshToken,
	removeToken: async () => {
		await TokenService.removeToken();
		// Also update auth state when token is removed
		set({ isAuthenticated: false, isInitialized: true });
	},

	/**
	 * Process queued requests after token refresh
	 */
	processQueue: (error: Error | null, token: string) => {
		const { failedQueue } = get();
		failedQueue.forEach(({ resolve, reject }) => {
			if (error) {
				reject(error);
			} else {
				resolve(token);
			}
		});
		set({ failedQueue: [] });
	},

	/**
	 * Refresh access token using refresh token
	 * @returns Promise<string> New access token
	 * @throws Error if refresh fails
	 */
	refreshAccessToken: async (): Promise<string> => {
		const state = get();

		// If already refreshing, queue this request
		if (state.isRefreshing) {
			return new Promise((resolve, reject) => {
				set({
					failedQueue: [...state.failedQueue, { resolve, reject }],
				});
			});
		}

		set({ isRefreshing: true });

		try {
			const token = await TokenRefreshService.refreshAccessToken();
			set({ isAuthenticated: true, isInitialized: true });
			return token;
		} catch (error) {
			set({ isAuthenticated: false, isInitialized: true });
			throw error;
	} finally {
		set({ isRefreshing: false });
	}
},
}));

// Set the auth store for the API after store creation
setAuthStoreForApi(useAuthStore);
