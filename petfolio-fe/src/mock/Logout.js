import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  /**
   * 로그아웃 Mock API
   * POST /api/v1/auth/logout
   */
  http.post(`${BASE_URL}/api/v1/auth/logout`, async () => {
    return HttpResponse.json(
      {
        status: 200,
        message: '로그아웃에 성공했습니다.',
        data: {},
      },
      { status: 200 }
    );
  }),
];
