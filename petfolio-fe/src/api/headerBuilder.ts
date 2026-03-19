import { getAccessToken } from './tokenManager';

/**
 * 요청 헤더를 빌드합니다.
 * - Content-Type: FormData가 아닌 경우 자동으로 application/json 설정
 * - Authorization: accessToken이 있으면 Bearer 토큰 자동 주입
 */
export const buildHeaders = (
    existingHeaders?: HeadersInit,
    body?: unknown
): Headers => {
    const headers = new Headers(existingHeaders);

    // Content-Type 자동 설정 (FormData가 아닐 때만)
    const isFormData = body instanceof FormData;
    if (!headers.has('Content-Type') && !isFormData) {
        headers.set('Content-Type', 'application/json');
    }

    // Authorization 자동 주입 (메모리 기반 accessToken)
    const token = getAccessToken();
    if (token && !headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
};
