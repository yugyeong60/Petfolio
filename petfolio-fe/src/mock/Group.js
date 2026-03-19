import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  /**
   * 그룹 생성 Mock API
   * POST /api/v1/groups
   */
  http.post(`${BASE_URL}/api/v1/groups`, async ({ request }) => {
    const { name } = await request.json();

    if (!name) {
      return HttpResponse.json(
        { status: 400, message: '그룹 이름을 입력해주세요.', data: null },
        { status: 400 }
      );
    }

    return HttpResponse.json(
      {
        status: 200,
        message: '그룹이 성공적으로 생성되었습니다.',
        data: {
          groupId: 1,
          name: name,
          inviteCode: 'A1B2C3D4',
        },
      },
      { status: 200 }
    );
  }),

  /**
   * 그룹 참여 Mock API
   * POST /api/v1/groups/join
   */
  http.post(`${BASE_URL}/api/v1/groups/join`, async ({ request }) => {
    const { inviteCode } = await request.json();

    if (!inviteCode) {
      return HttpResponse.json(
        { status: 400, message: '초대 코드를 입력해주세요.', data: null },
        { status: 400 }
      );
    }

    return HttpResponse.json(
      {
        status: 200,
        message: '그룹에 성공적으로 참여했습니다.',
        data: {
          groupId: 1,
          groupName: '우리 가족',
        },
      },
      { status: 200 }
    );
  }),
];
