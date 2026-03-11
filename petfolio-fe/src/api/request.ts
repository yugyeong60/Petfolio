// 커스텀 에러 클래스: API 에러 응답 구조를 포함하도록 구성
export class ApiError extends Error {
    status: number;
    data?: any;

    constructor(status: number, message: string, data?: any) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.data = data;
    }
}

// 환경 변수 연동 (설정되어 있지 않으면 기본값 사용)
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

interface RequestOptions<B> extends Omit<RequestInit, 'body'> {
    body?: B;
}

// ==========================================
// 토큰 갱신 관련 (1번 재시도 + 큐잉)
// ==========================================

let isRefreshing = false;
let waitQueue: ((token: string) => void)[] = [];

const refreshAccessToken = async (): Promise<string> => {
    const refreshToken = localStorage.getItem('refreshToken');

    if (!refreshToken) {
        throw new Error('No refresh token');
    }

    const response = await fetch(`${API_BASE_URL}/api/v1/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (!response.ok) {
        // refresh 토큰도 만료 → 로그인 페이지로 이동
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        throw new ApiError(response.status, '세션이 만료되었습니다. 다시 로그인해주세요.');
    }

    const data = await response.json();
    const newToken = data.data.access_token;
    localStorage.setItem('accessToken', newToken);
    return newToken;
};

// ==========================================
// 메인 request 함수
// ==========================================

export const request = async <T, B = unknown>(
    path: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' = 'GET',
    options: RequestOptions<B> = {},
    _isRetry = false // 재시도 여부 (내부용, 무한루프 방지)
): Promise<T> => {
    const url = `${API_BASE_URL}${path}`;
    const headers = new Headers(options.headers);

    const { body, ...restOptions } = options;

    // 1. Content-Type 자동 설정 (FormData가 아닐 때만)
    const isFormData = body instanceof FormData;
    if (!headers.has('Content-Type') && !isFormData) {
        headers.set('Content-Type', 'application/json');
    }

    // 2. Authorization 자동 주입
    const token = localStorage.getItem('accessToken');
    if (token && !headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    const config: RequestInit = {
        ...restOptions,
        method,
        headers,
    };

    // GET 메서드가 아니면서 body가 존재하는 경우 직렬화 분기 처리
    if (body && method !== 'GET') {
        config.body = isFormData ? (body as BodyInit) : JSON.stringify(body);
    }

    try {
        const response = await fetch(url, config);

        // ==========================================
        // 401 처리: 토큰 갱신 + 1번 재시도
        // ==========================================
        if (response.status === 401) {
            // 재시도였는데도 401 → 무한루프 방지, 로그인으로 이동
            if (_isRetry) {
                localStorage.removeItem('accessToken');
                localStorage.removeItem('refreshToken');
                window.location.href = '/login';
                throw new ApiError(401, '인증이 만료되었습니다.');
            }

            // 이미 다른 요청이 갱신 중 → 큐에 대기
            if (isRefreshing) {
                return new Promise<T>((resolve, reject) => {
                    waitQueue.push((newToken: string) => {
                        headers.set('Authorization', `Bearer ${newToken}`);
                        request<T, B>(path, method, options, true)
                            .then(resolve)
                            .catch(reject);
                    });
                });
            }

            // 첫 번째 401 → 갱신 시작
            isRefreshing = true;
            try {
                const newToken = await refreshAccessToken();
                isRefreshing = false;

                // 대기 중이던 요청들 일괄 재실행
                waitQueue.forEach(cb => cb(newToken));
                waitQueue = [];

                // 원래 요청 재시도 (_isRetry = true)
                return request<T, B>(path, method, options, true);
            } catch (error) {
                isRefreshing = false;
                waitQueue = [];
                throw error;
            }
        }

        // ==========================================
        // 일반 에러 처리
        // ==========================================
        if (!response.ok) {
            let errorData;
            try {
                errorData = await response.json();
            } catch (e) {
                errorData = await response.text();
            }
            throw new ApiError(response.status, response.statusText, errorData);
        }

        // 응답 본문이 없는 경우 (204 No Content 등)
        const text = await response.text();
        if (!text) {
            return {} as T;
        }

        return JSON.parse(text) as T;
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }
        throw new Error(`Network Error: ${error instanceof Error ? error.message : 'Unknown'}`);
    }
};