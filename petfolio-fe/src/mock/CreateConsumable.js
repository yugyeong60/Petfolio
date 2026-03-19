import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  /**
   * 도감(소비재) 생성 Mock API (POST)
   */
  http.post(`${BASE_URL}/api/v1/consumables`, async ({ request }) => {
    // 요청 바디 파싱 (유효성 검사 등 필요시 사용)
    const body = await request.json();
    const { categoryId, name, purchaseCycleDays, lastPurchaseDate, nextPurchaseDate, petIds } = body;

    // 명세서 기반 필수값 간단 검증
    if (!categoryId || !name || !purchaseCycleDays || !lastPurchaseDate || !nextPurchaseDate || !petIds) {
      return HttpResponse.json(
        { status: 400, message: "필수 파라미터가 누락되었습니다.", data: null },
        { status: 400 }
      );
    }

    // 명세서 상 Response Body 내용 반환 (성공 시)
    return HttpResponse.json(
      { 
        status: 200, 
        message: "소비재 생성을 성공했습니다.", 
        data: {
          consumableId: 1073741824
        }
      },
      { status: 200 }
    );
  }),
];
