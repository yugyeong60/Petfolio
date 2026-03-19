import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  /**
   * 특정 카드의 거래 내역 목록 조회 Mock API (GET)
   */
  http.get(`${BASE_URL}/api/v1/transactions/:cardId/transactions`, async ({ params }) => {
    const { cardId } = params;

    if (!cardId) {
      return HttpResponse.json(
        { status: 400, message: "cardId is required.", data: null },
        { status: 400 }
      );
    }

    return HttpResponse.json(
      {
        status: 200,
        message: "거래 내역 목록을 성공적으로 불러왔습니다.",
        data: {
          content: [
            {
              transactionId: 9007199254740991,
              transactionDate: "2026-03-19T10:00:00Z",
              merchantName: "몰리스펫샵",
              amount: 50000,
              categoryId: 1073741824,
              categoryName: "반려동물 용품",
              isPetExpense: true,
              isClassified: true
            },
            {
              transactionId: 9007199254740992,
              transactionDate: "2026-03-18T18:30:00Z",
              merchantName: "스타벅스",
              amount: 5500,
              categoryId: 1073741825,
              categoryName: "식비",
              isPetExpense: false,
              isClassified: true
            }
          ],
          hasNext: true // 스웨거 예시처럼 true 반환
        }
      },
      { status: 200 }
    );
  }),
];
