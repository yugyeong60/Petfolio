import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  /**
   * 외부 은행 거래 내역 수동 동기화 Mock API (POST)
   */
  http.post(`${BASE_URL}/api/v1/transactions/sync`, async ({ request }) => {
    const url = new URL(request.url);
    const cardId = url.searchParams.get('cardId');

    // Query Parameter 필수값 검증
    if (!cardId) {
      return HttpResponse.json(
        { 
          status: 400, 
          message: "cardId 쿼리 파라미터가 필요합니다.", 
          data: null 
        },
        { status: 400 }
      );
    }

    // 명세서 상 Response Body 내용 반환 (성공 시)
    return HttpResponse.json(
      { 
        status: 200, 
        message: "수동 동기화를 성공적으로 마쳤습니다.", 
        data: 1073741824 // Swagger 예시 값 기반 (동기화된 건수 혹은 관련 ID 등)
      },
      { status: 200 }
    );
  }),
];
