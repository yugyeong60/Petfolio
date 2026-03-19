import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  /**
   * 거래 내역 상세 조회 Mock API (GET)
   */
  http.get(`${BASE_URL}/api/v1/transactions/:transactionId/details`, async ({ params }) => {
    const { transactionId } = params;

    if (!transactionId) {
      return HttpResponse.json(
        { status: 400, message: "transactionId is required.", data: null },
        { status: 400 }
      );
    }

    return HttpResponse.json(
      {
        status: 200,
        message: "거래 상세 정보를 성공적으로 불러왔습니다.",
        data: {
          transactionId: Number(transactionId),
          classifications: [
            {
              categoryId: 1,
              categoryName: "식비",
              amount: 50000,
              memo: "사료 구매",
              petAllocations: [
                {
                  petId: 101,
                  petName: "초코",
                  allocatedAmount: 30000
                },
                {
                  petId: 102,
                  petName: "쿠키",
                  allocatedAmount: 20000
                }
              ]
            },
            {
              categoryId: 2,
              categoryName: "의료비",
              amount: 30000,
              memo: "예방 접종",
              petAllocations: [
                {
                  petId: 101,
                  petName: "초코",
                  allocatedAmount: 30000
                }
              ]
            }
          ]
        }
      },
      { status: 200 }
    );
  }),
];
