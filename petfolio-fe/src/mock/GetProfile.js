import { http, HttpResponse } from 'msw';

export const handlers = [
  /**
   * 내 프로필 정보 조회 Mock API
   * GET /api/v1/members/me
   */
  http.get('*/api/v1/members/me', () => {
    return HttpResponse.json({
      status: 200,
      message: '회원 정보 조회 성공',
      data: {
        memberId: 1,
        email: 'kim@example.com',
        name: '김집사',
        nickname: '집사님',
        groupName: '초코네 가족',
        role: 'HOST',
      },
    }, { status: 200 });
  }),
];
