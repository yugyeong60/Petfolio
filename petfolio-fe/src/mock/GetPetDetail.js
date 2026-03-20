import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  /**
   * 반려동물 상세 조회 Mock API (GET)
   * GET /api/v1/pets/:petId
   */
  http.get(`${BASE_URL}/api/v1/pets/:petId`, async ({ params }) => {
    const { petId } = params;

    // 가상의 반려동물 상세 정보 응답 (ID 연동)
    return HttpResponse.json(
      {
        status: 200,
        message: "성공",
        data: {
          id: Number(petId) || 1,
          name: "초코",
          gender: "MALE",
          species: "DOG",
          breed: "푸들",
          birthdate: "2020-01-01",
          weight: 4.5,
          memo: "알레르기 있음",
          is_neutered: true,
          created_at: "2023-10-01T12:00:00Z"
        }
      },
      { status: 200 }
    );
  }),
];
