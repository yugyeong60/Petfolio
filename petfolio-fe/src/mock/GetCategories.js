import { http, HttpResponse } from 'msw';

export const handlers = [

  http.get('*/api/v1/categories', async () => {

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
