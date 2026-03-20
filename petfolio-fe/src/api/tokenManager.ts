import { ApiError, API_BASE_URL } from './types';

let accessToken: string | null = null;

export const getAccessToken = (): string | null => accessToken;

export const setAccessToken = (token: string): void => {
    accessToken = token;
};

export const clearAccessToken = (): void => {
    accessToken = null;
};

let isRefreshing = false;
let waitQueue: ((token: string) => void)[] = [];

export const refreshAccessToken = async (): Promise<string> => {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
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

export const getIsRefreshing = () => isRefreshing;
export const setIsRefreshing = (value: boolean) => { isRefreshing = value; };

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
