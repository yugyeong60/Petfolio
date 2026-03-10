import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  http.post(`${BASE_URL}/api/v1/pets`, async ({ request }) => {
    const newPet = await request.json();

    return HttpResponse.json(
      {
        status: 200,
        message: "POST - 반려동물 정보 등록에 성공했습니다.",
        data: { id: 1, ...newPet } 
      }, 
      { status: 200 }
    );
  }),

  http.get(`${BASE_URL}/api/v1/pets`, async ({ request }) => {
    
    const authHeader = request.headers.get('Authorization');
    if (!authHeader) {
      return HttpResponse.json(
        { status: 404, message: "사용자 정보를 읽어올 수 없습니다." },
        { status: 404 }
      );
    }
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