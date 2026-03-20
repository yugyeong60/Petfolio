import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  /**
   * 일간 가계부 상세 내역 조회 Mock API (GET)
   */
  http.get(`${BASE_URL}/api/v1/transactions/ledger/daily`, async ({ request }) => {
    const url = new URL(request.url);
    const date = url.searchParams.get('date');

    if (!date) {
      return HttpResponse.json(
        { status: 400, message: "date parameter is required.", data: null },
        { status: 400 }
      );
    }

    // 명세서 상 Response Body 내용 반환
    return HttpResponse.json(
      { 
        status: 200, 
        message: "조회 성공", 
        data: [
          {
            detailId: 1,
            merchantName: "다이소",
            categoryName: "장난감",
            payerName: "홍길동",
            amount: 5000,
            memo: "강아지 삑삑이 장난감",
            petNames: ["초코", "몽이"],
            stickerImageUrl: "https://example.com/sticker.png"
          },
          {
            detailId: 2,
            merchantName: "동물병원",
            categoryName: "병원비",
            payerName: "홍길동",
            amount: 45000,
            memo: "종합백신 접종",
            petNames: ["초코"],
            stickerImageUrl: "https://example.com/sticker2.png"
          }
        ]
      },
      { status: 200 }
    );
  }),
];
