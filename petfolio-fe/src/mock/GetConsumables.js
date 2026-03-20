import { http, HttpResponse } from 'msw';

export const handlers = [

  http.get('*/api/v1/consumables', async () => {

    return HttpResponse.json(
      {
        status: 200,
        message: "소비재 목록을 성공적으로 불러왔습니다.",
        data: [
          {
            id: 1073741824,
            categoryId: 1073741824,
            categoryName: "사료/간식",
            name: "하림 펫푸드 닭가슴살",
            purchaseCycleDays: 30,
            lastPurchaseDate: "2026-02-19",
            nextPurchaseDate: "2026-03-19",
            purchaseUrl: "https://example.com/item/1"
          },
          {
            id: 1073741825,
            categoryId: 1073741825,
            categoryName: "장난감",
            name: "강아지 삑삑이 장난감",
            purchaseCycleDays: 60,
            lastPurchaseDate: "2026-01-19",
            nextPurchaseDate: "2026-03-19",
            purchaseUrl: "https://example.com/item/2"
          }
        ]
      },
      { status: 200 }
    );
  }),
];
