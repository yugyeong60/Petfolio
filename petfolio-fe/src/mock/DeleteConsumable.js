import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  /**
   * 도감(소비재) 삭제 Mock API (DELETE)
   */
  http.delete(`${BASE_URL}/api/v1/consumables/:consumableId`, async ({ params }) => {
    const { consumableId } = params;

    if (!consumableId) {
      return HttpResponse.json(
        { status: 400, message: "consumableId is required.", data: null },
        { status: 400 }
      );
    }

    // 명세서 상 Response Body 내용 반환 (성공 시 data 배열은 빈 객체 {})
    return HttpResponse.json(
      { 
        status: 200, 
        message: "소비재가 성공적으로 삭제되었습니다.", 
        data: {}
      },
      { status: 200 }
    );
  }),
];
