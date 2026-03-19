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

// 프록시를 통해 API 호출 — next.config.ts의 rewrites가 백엔드로 전달
export const API_BASE_URL = '';

export interface RequestOptions<B> extends Omit<RequestInit, 'body'> {
    body?: B;
}
