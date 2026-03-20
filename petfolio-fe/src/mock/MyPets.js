import { http, HttpResponse } from 'msw';

export const handlers = [
  /**
   * 반려동물 등록 Mock API
   * POST /api/v1/pets (배열로 여러 마리 등록 가능)
   */
  http.post('*/api/v1/pets', async ({ request }) => {
    const body = await request.json();

    // 배열로 들어오는 경우 처리
    const pets = Array.isArray(body) ? body : [body];

    const responseData = pets.map((pet, idx) => ({
      id: idx + 1,
      name: pet.name,
      species: pet.species,
      breed: pet.breed,
      gender: pet.gender,
      weight: pet.weight,
    }));

    return HttpResponse.json(
      {
        status: 200,
        message: "POST - 반려동물 정보 등록에 성공했습니다.",
        data: responseData,
      },
      { status: 200 }
    );
  }),

  /**
   * 반려동물 목록 조회 Mock API
   * GET /api/v1/pets
   */
  http.get('*/api/v1/pets', async ({ request }) => {
    return HttpResponse.json(
      {
        status: 200,
        message: "GET - 상세 정보 불러오기를 성공했습니다.",
        data: [
          {
            name: "초코",
            species: "DOG",
            breed: "Poodle",
            gender: "MALE",
            weight: 5.5
          },
          {
            name: "치즈",
            species: "CAT",
            breed: "Korean Short Hair",
            gender: "FEMALE",
            weight: 4.2
          }
        ]
      },
      { status: 200 }
    );
  }),
];