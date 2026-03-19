import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  /**
   * 전체 카테고리 조회 Mock API (GET)
   */
  http.get(`${BASE_URL}/api/v1/categories`, async () => {
    // 명세서 상 No parameters
    return HttpResponse.json(
      { 
        status: 200, 
        message: "조회 성공", 
        data: [
          { categoryId: 1, categoryName: "식비" },
          { categoryId: 2, categoryName: "반려동물용품" },
          { categoryId: 3, categoryName: "병원비" },
          { categoryId: 4, categoryName: "미용/목욕" },
          { categoryId: 5, categoryName: "기타" }
        ]
      },
      { status: 200 }
    );
  }),
];
