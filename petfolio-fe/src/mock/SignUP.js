import { http, HttpResponse } from 'msw';

export const signUpHandlers = [
  http.post('*/api/v1/auth/signup', async ({ request }) => {
    const body = await request.json();
    const { email, password, nickname } = body;

    // 명세서 예시 데이터와 다를 경우 실패 처리 (이메일 형식 검증)
    if (email !== 'test@test.com') {
      return HttpResponse.json(
        {
          status: 400,
          message: "이메일 형식이 올바르지 않습니다."
        },
        { status: 400 }
      );
    }

    // 성공 응답 (201)
    return HttpResponse.json(
      {
        code: 201,
        isSuccess: true,
        message: "회원가입 성공",
        result: {
          userId: 1
        }
      },
      { status: 201 }
    );
  }),
];