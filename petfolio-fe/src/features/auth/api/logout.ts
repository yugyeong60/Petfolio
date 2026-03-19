import { request } from '@/api/request';
import { getRefreshToken, clearTokens } from '@/api/tokenManager';
import { LogoutRequest, LogoutResponse } from '../types/logout';

/**
 * 로그아웃 API
 * POST /api/v1/auth/logout
 * 성공/실패 관계없이 로컬 토큰은 삭제
 */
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
        // 서버 요청 성공/실패 상관없이 로컬 토큰 삭제
        clearTokens();
    }
};
