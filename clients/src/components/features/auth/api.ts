import { BASE } from "./constants/authUrl";
import { BaseApi } from "../../../common/lib/axios";
import type { LoginRequest, RegisterRequest, LogoutRequest } from "../../../types/requests/auth/index";
import type { LoginResponse, RegisterResponse } from "../../../types/responses/auth/index";
import type { LogoutResponse } from "../../../types/responses/auth/logout";
import type { RefreshTokensResponse } from "../../../types/responses/auth/refresh";

class AuthApi extends BaseApi {
    async login(data: LoginRequest): Promise<LoginResponse | null> {
        return await this.tryPost<LoginResponse, LoginRequest>(BASE('login'), data);
    }

    async register(data: RegisterRequest): Promise<RegisterResponse | null> {
        return await this.tryPost<RegisterResponse, RegisterRequest>(BASE('register'), data);
    }

    async logout(body: LogoutRequest): Promise<LogoutResponse | null> {
        return await this.tryPost<LogoutResponse, LogoutRequest>(
            BASE('logout'),
            body
        );
    }

    async refresh(
        userId: string,
        refreshToken: string
    ): Promise<RefreshTokensResponse | null> {
        return await this.tryPost<RefreshTokensResponse, undefined>(
            BASE('refresh'),
            undefined as unknown as undefined,
            undefined,
            {
                headers: {
                    'x-user-id': userId,
                    'x-refresh-token': refreshToken,
                },
            }
        );
    }
}

export const authApi: AuthApi = new AuthApi();

// Set the auth store after the store is available
// This will be called from the store initialization
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const setAuthStoreForApi = (store: any) => {
    authApi.setAuthStore(store);
};