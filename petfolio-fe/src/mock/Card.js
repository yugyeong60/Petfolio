import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  /**
   * 외부 은행 카드 연동 등록 Mock API
   * POST /api/v1/cards
   */
  http.post(`${BASE_URL}/api/v1/cards`, async ({ request }) => {
    const { cardNo, cvc } = await request.json();


    // 성공 응답 (Swagger 명세 기준)
    return HttpResponse.json(
      {
        status: 200,
        message: "카드 등록에 성공했습니다.",
        data: {} // Swagger 상의 빈 객체
      },
      { status: 200 }
    );
  }),
];
