import { ApiError, API_BASE_URL, RequestOptions } from './types';
import {
    clearAccessToken,
    refreshAccessToken,
    getIsRefreshing,
    setIsRefreshing,
    enqueueWait,
    flushWaitQueue,
    clearWaitQueue,
} from './tokenManager';
import { buildHeaders } from './headerBuilder';
import { parseResponse } from './responseParser';

// ==========================================
// re-export — 기존 import 호환 유지
// ==========================================
export { ApiError } from './types';
export type { RequestOptions } from './types';

// ==========================================
// 메인 request 함수
// ==========================================

export const request = async <T, B = unknown>(
    path: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' = 'GET',
    options: RequestOptions<B> = {},
    _isRetry = false
): Promise<T> => {
    const url = `${API_BASE_URL}${path}`;
    const { body, ...restOptions } = options;

    // 1. 헤더 빌드
    const headers = buildHeaders(options.headers, body);

    // 2. fetch 설정
    const config: RequestInit = {
        ...restOptions,
        method,
        headers,
        credentials: 'include', // httpOnly 쿠키 자동 전송
    };

    if (body && method !== 'GET') {
        const isFormData = body instanceof FormData;
        config.body = isFormData ? (body as BodyInit) : JSON.stringify(body);
    }

    try {
        const response = await fetch(url, config);

        // 3. 401 처리: 토큰 갱신 + 재시도
        if (response.status === 401) {
            return handle401<T, B>(path, method, options, headers, _isRetry);
        }

        // 4. 응답 파싱
        return parseResponse<T>(response);
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }
        throw new Error(`Network Error: ${error instanceof Error ? error.message : 'Unknown'}`);
    }
};

// ==========================================
// 401 처리 (내부 함수)
// ==========================================

const handle401 = async <T, B = unknown>(
    path: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
    options: RequestOptions<B>,
    headers: Headers,
    _isRetry: boolean
): Promise<T> => {
    // 재시도였는데도 401 → 무한루프 방지
    if (_isRetry) {
        clearAccessToken();
        window.location.href = '/login';
        throw new ApiError(401, '인증이 만료되었습니다.');
    }

    // 이미 다른 요청이 갱신 중 → 큐에 대기
    if (getIsRefreshing()) {
        return new Promise<T>((resolve, reject) => {
            enqueueWait((newToken: string) => {
                headers.set('Authorization', `Bearer ${newToken}`);
                request<T, B>(path, method, options, true)
                    .then(resolve)
                    .catch(reject);
            });
        });
    }

    // 첫 번째 401 → 갱신 시작
    setIsRefreshing(true);
    try {
        const newToken = await refreshAccessToken();
        setIsRefreshing(false);
        flushWaitQueue(newToken);
        return request<T, B>(path, method, options, true);
    } catch (error) {
        setIsRefreshing(false);
        clearWaitQueue();
        throw error;
    }
};