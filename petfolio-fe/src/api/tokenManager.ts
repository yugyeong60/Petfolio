import { ApiError, API_BASE_URL } from './types';

// ==========================================
// 토큰 저장 / 조회 / 삭제
// ==========================================

export const getAccessToken = (): string | null =>
    localStorage.getItem('accessToken');

export const getRefreshToken = (): string | null =>
    localStorage.getItem('refreshToken');

export const setTokens = (accessToken: string, refreshToken?: string): void => {
    localStorage.setItem('accessToken', accessToken);
    if (refreshToken) {
        localStorage.setItem('refreshToken', refreshToken);
    }
};

export const clearTokens = (): void => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
};

// ==========================================
// 토큰 갱신 (refresh + 큐잉)
// ==========================================

let isRefreshing = false;
let waitQueue: ((token: string) => void)[] = [];

export const refreshAccessToken = async (): Promise<string> => {
    const refreshToken = getRefreshToken();

    if (!refreshToken) {
        throw new Error('No refresh token');
    }

    const response = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!response.ok) {
        clearTokens();
        window.location.href = '/login';
        throw new ApiError(response.status, '세션이 만료되었습니다. 다시 로그인해주세요.');
    }

    const data = await response.json();
    const newAccessToken = data.data.access_token;
    const newRefreshToken = data.data.refresh_token;
    setTokens(newAccessToken, newRefreshToken);
    return newAccessToken;
};

/** 갱신 중인지 여부 */
export const getIsRefreshing = () => isRefreshing;
export const setIsRefreshing = (value: boolean) => { isRefreshing = value; };

/** 대기 큐 관리 */
export const enqueueWait = (callback: (token: string) => void) => {
    waitQueue.push(callback);
};

export const flushWaitQueue = (newToken: string) => {
    waitQueue.forEach(cb => cb(newToken));
    waitQueue = [];
};

export const clearWaitQueue = () => {
    waitQueue = [];
};
