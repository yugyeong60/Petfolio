import { ApiError } from './types';

/**
 * API 응답을 파싱합니다.
 * - 에러 응답 (4xx, 5xx): ApiError throw
 * - 빈 응답 (204 등): 빈 객체 반환
 * - 정상 응답: JSON 파싱 후 반환
 */
export const parseResponse = async <T>(response: Response): Promise<T> => {
    // 본문 스트림을 한 번만 읽습니다.
    const text = await response.text();
    
    // 읽어온 텍스트가 있으면 JSON 파싱을 시도합니다.
    let data;
    try {
        data = text ? JSON.parse(text) : {};
    } catch {
        // 파싱에 실패하면(HTML 등) 원본 텍스트를 사용합니다.
        data = text;
    }

    if (!response.ok) {
        throw new ApiError(response.status, response.statusText, data);
    }

    return data as T;
};
