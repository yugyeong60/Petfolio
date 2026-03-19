import { ApiError, API_BASE_URL } from './types';

// ==========================================
// Access Token — 메모리 기반 관리
// (Refresh Token은 httpOnly 쿠키로 서버가 관리)
// ==========================================

let accessToken: string | null = null;

export const getAccessToken = (): string | null => accessToken;

export const setAccessToken = (token: string): void => {
    accessToken = token;
};

export const clearAccessToken = (): void => {
    accessToken = null;
};

// ==========================================
// 토큰 갱신 (refresh + 큐잉)
// ==========================================

let isRefreshing = false;
let waitQueue: ((token: string) => void)[] = [];

export const refreshAccessToken = async (): Promise<string> => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
        method: 'POST',
        credentials: 'include', // httpOnly 쿠키(refresh_token) 자동 전송
    });

    if (!response.ok) {
        clearAccessToken();
        window.location.href = '/login';
        throw new ApiError(response.status, '세션이 만료되었습니다. 다시 로그인해주세요.');
    }

    const data = await response.json();
    const newAccessToken = data.data.accessToken;
    setAccessToken(newAccessToken);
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
