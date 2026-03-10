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

export const request = async <T, B = unknown>(
    path: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' = 'GET',
    options: RequestOptions<B> = {}
): Promise<T> => {
    const url = `${API_BASE_URL}${path}`;
    const headers = new Headers(options.headers);

    const { body, ...restOptions } = options;

    // 이미지를 전송하는 FormData 인스턴스가 아닐 경우 기본 JSON 타입 설정
    const isFormData = body instanceof FormData;
    if (!headers.has('Content-Type') && !isFormData) {
        headers.set('Content-Type', 'application/json');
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

        // 1. 상태 코드가 200번대가 아닐 경우 에러 처리
        if (!response.ok) {
            let errorData;
            try {
                errorData = await response.json(); // 서버에서 준 에러 JSON 바디 파싱 시도
            } catch (e) {
                errorData = await response.text(); // JSON이 아니면 텍스트로라도 저장
            }
            throw new ApiError(response.status, response.statusText, errorData);
        }

        // 2. 응답 본문이 없는 경우 (204 No Content 등)를 위한 방어 로직
        const text = await response.text();
        if (!text) {
            return {} as T; // 빈 응답일 때 제네릭 타입에 맞춰 빈 객체 반환
        }

        // 3. 정상 파싱 후 리턴
        return JSON.parse(text) as T;
    } catch (error) {
        // 이미 throw된 ApiError는 그대로 전파
        if (error instanceof ApiError) {
            throw error;
        }
        // 네트워크 커넥션 에러 등 알 수 없는 에러
        throw new Error(`Network Error: ${error instanceof Error ? error.message : 'Unknown'}`);
    }
};
