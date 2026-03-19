import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  /**
   * 도감(소비재) 수정 Mock API (PATCH)
   */
  http.patch(`${BASE_URL}/api/v1/consumables/:consumableId`, async ({ request, params }) => {
    const { consumableId } = params;
    
    // 바디 데이터 유효성 검사 (필요 시)
    const body = await request.json();
    const { categoryId, name, purchaseCycleDays, lastPurchaseDate, nextPurchaseDate, petIds } = body;

    if (!consumableId) {
      return HttpResponse.json(
        { status: 400, message: "consumableId is required.", data: null },
        { status: 400 }
      );
    }

    if (!categoryId || !name || !purchaseCycleDays || !lastPurchaseDate || !nextPurchaseDate || !petIds) {
      return HttpResponse.json(
        { status: 400, message: "필수 파라미터가 누락되었습니다.", data: null },
        { status: 400 }
      );
    }

    // 명세서 상 Response Body 내용 반환 (성공 시 data 배열은 빈 객체 {})
    return HttpResponse.json(
      { 
        status: 200, 
        message: "소비재 정보가 성공적으로 수정되었습니다.", 
        data: {}
      },
      { status: 200 }
    );
  }),
];
