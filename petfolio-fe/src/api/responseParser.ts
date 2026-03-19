import { ApiError } from './types';

/**
 * API 응답을 파싱합니다.
 * - 에러 응답 (4xx, 5xx): ApiError throw
 * - 빈 응답 (204 등): 빈 객체 반환
 * - 정상 응답: JSON 파싱 후 반환
 */
export const parseResponse = async <T>(response: Response): Promise<T> => {
    if (!response.ok) {
        let errorData;
        try {
            errorData = await response.json();
        } catch {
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
};
