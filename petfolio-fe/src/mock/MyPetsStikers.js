import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  http.get(`${BASE_URL}/api/v1/stickers`, async ({ request }) => {
    
    // [실패 시나리오] Authorization 헤더 검증 예시
    const authHeader = request.headers.get('Authorization');
    if (!authHeader) {
      return HttpResponse.json(
        { status: 404, message: "사용자 정보를 읽어올 수 없습니다." },
        { status: 404 }
      );
    }

    // [성공 시나리오] 불필요한 중첩을 제거하고 직관적인 구조로 변경!
    return HttpResponse.json(
      {
        status: 200,
        message: "GET - 상세 정보 불러오기를 성공했습니다.",
        data: [
          {
            id: 1,
            category_id: 3,
            category_name: "MEAL",
            // 밥(MEAL) 느낌이 나는 주황색 임시 이미지 URL
            image_url: "https://placehold.co/150x150/FF9F43/white?text=MEAL",
            created_at: "2026-03-10T14:00:00Z"
          },
          {
            id: 2,
            category_id: 5,
            category_name: "MEDICAL",
            // 병원(MEDICAL) 느낌이 나는 파란색 임시 이미지 URL
            image_url: "https://placehold.co/150x150/00CFE8/white?text=MEDICAL",
            created_at: "2026-03-10T15:30:00Z"
          }
        ]
      },
      { status: 200 } // HTTP 상태 코드
    );
  }),
];