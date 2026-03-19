import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  /**
   * 반려 동물 지출 여부 수정 Mock API (PATCH)
   */
  http.patch(`${BASE_URL}/api/v1/transactions/:transactionId/pet-expense`, async ({ params, request }) => {
    const { transactionId } = params;

    if (!transactionId) {
      return HttpResponse.json(
        { status: 400, message: "transactionId is required.", data: null },
        { status: 400 }
      );
    }

    try {
      const { isPetExpense } = await request.json();

      if (typeof isPetExpense !== 'boolean') {
        return HttpResponse.json(
          { status: 400, message: "isPetExpense must be a boolean.", data: null },
          { status: 400 }
        );
      }

      return HttpResponse.json(
        { status: 200, message: "반려 동물 지출 여부가 성공적으로 수정되었습니다.", data: {} },
        { status: 200 }
      );
    } catch (e) {
      return HttpResponse.json(
        { status: 400, message: "Invalid request body.", data: null },
        { status: 400 }
      );
    }
  }),
];
