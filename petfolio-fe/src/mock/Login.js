import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  /**
   * 로그인 Mock API
   * POST /api/v1/auth/login
   */
  http.post(`${BASE_URL}/api/v1/auth/login`, async ({ request }) => {
    const { email, password } = await request.json();

    if (!email || !password) {
      return HttpResponse.json(
        { status: 400, message: '이메일과 비밀번호를 입력해주세요.' },
        { status: 400 }
      );
    }

    return HttpResponse.json(
      {
        status: 200,
        message: '로그인에 성공했습니다.',
        data: {
          accessToken: 'mock-access-token-abc123',
          refreshToken: 'mock-refresh-token-xyz456',
        },
      },
      { status: 200 }
    );
  }),
];
