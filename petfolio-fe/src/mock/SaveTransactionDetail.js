import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  /**
   * 거래 내역 상세 저장 Mock API (POST)
   */
  http.post(`${BASE_URL}/api/v1/transactions/:transactionId/details`, async ({ params, request }) => {
    const { transactionId } = params;
    const url = new URL(request.url);
    const userId = url.searchParams.get('userId');

    if (!userId || !transactionId) {
      return HttpResponse.json(
        { status: 400, message: "userId and transactionId are required.", data: null },
        { status: 400 }
      );
    }

    return HttpResponse.json(
      { status: 200, message: "거래 내역 상세 정보가 성공적으로 저장되었습니다.", data: {} },
      { status: 200 }
    );
  }),
];
