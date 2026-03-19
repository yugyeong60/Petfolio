import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  /**
   * 외부 은행 카드 연동 등록 Mock API
   * POST /api/v1/cards?userId={userId}
   */
  http.post(`${BASE_URL}/api/v1/cards`, async ({ request }) => {
    const url = new URL(request.url);
    const userId = url.searchParams.get('userId');
    const { cardNo, cvc } = await request.json();

    // userId가 없으면 에러 응답 (명세상 필수)
    if (!userId) {
      return HttpResponse.json(
        {
          status: 400,
          message: "userId query parameter is required.",
          data: null
        },
        { status: 400 }
      );
    }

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
