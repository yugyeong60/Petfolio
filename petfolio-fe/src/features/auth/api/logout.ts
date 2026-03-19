import { request } from '@/api/request';
import { getRefreshToken, clearTokens } from '@/api/tokenManager';
import { LogoutRequest, LogoutResponse } from '../types/logout';

export const logout = async (): Promise<void> => {
    const refreshToken = getRefreshToken();

    try {
        if (refreshToken) {
            await request<LogoutResponse, LogoutRequest>(
                '/api/v1/auth/logout',
                'POST',
                { body: { refreshToken } }
            );
        }
    } finally {
        clearTokens();
    }
};
