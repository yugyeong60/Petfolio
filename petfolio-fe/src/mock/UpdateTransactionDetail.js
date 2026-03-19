import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  /**
   * 결제 상세 내역 수정 Mock API (PUT)
   */
  http.put(`${BASE_URL}/api/v1/transactions/:transactionId/details`, async ({ params }) => {
    const { transactionId } = params;

    if (!transactionId) {
      return HttpResponse.json(
        { status: 400, message: "transactionId is required.", data: null },
        { status: 400 }
      );
    }


    return HttpResponse.json(
      { status: 200, message: "결제 상세 내역이 성공적으로 수정되었습니다.", data: {} },
      { status: 200 }
    );
  }),
];
