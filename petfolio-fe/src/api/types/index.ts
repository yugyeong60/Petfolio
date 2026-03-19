// 커스텀 에러 클래스: API 에러 응답 구조를 포함하도록 구성
export class ApiError extends Error {
    status: number;
    data?: unknown;

    constructor(status: number, message: string, data?: unknown) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.data = data;
    }

    /** data 객체에서 message 필드를 안전하게 추출 */
    getDataMessage(): string | undefined {
        if (this.data && typeof this.data === 'object' && 'message' in this.data) {
            return String((this.data as Record<string, unknown>).message);
        }
        return undefined;
    }
}

// 프록시를 통해 API 호출 — next.config.ts의 rewrites가 백엔드로 전달
export const API_BASE_URL = '';

export interface RequestOptions<B> extends Omit<RequestInit, 'body'> {
    body?: B;
}
