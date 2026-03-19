import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  /**
   * 연동된 카드 목록 조회 Mock API (GET)
   */
  http.get(`${BASE_URL}/api/v1/cards`, async () => {
    // 명세서 상 No parameters 이므로 곧바로 성공 응답 반환
    return HttpResponse.json(
      {
        status: 200,
        message: "카드 목록을 성공적으로 불러왔습니다.",
        data: [
          {
            cardId: 1073741824,
            cardCompany: "신한카드",
            cardName: "Deep Dream",
            maskedCardNo: "1234-****-****-5678"
          },
          {
            cardId: 1073741825,
            cardCompany: "현대카드",
            cardName: "ZERO Edition2",
            maskedCardNo: "9876-****-****-4321"
          }
        ]
      },
      { status: 200 }
    );
  }),
];
