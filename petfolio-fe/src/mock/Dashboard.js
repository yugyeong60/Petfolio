import { http, HttpResponse } from 'msw';

export const handlers = [
  /**
   * 대시보드 요약 정보 Mock API
   * GET /api/v1/dashboard/summary
   */
  http.get('*/api/v1/dashboard/summary', () => {
    return HttpResponse.json({
      status: 200,
      message: '대시보드 조회 성공',
      data: {
        // 카테고리별 지출 (레이더 차트)
        categorySpending: {
          data: [43, 24, 11, 8, 7, 7],
          labels: ['사료', '병원/의료', '미용', '약/영양제', '용품', '간식'],
        },
        // 지출 분석 (정규분포)
        spendingAnalysis: {
          mySpending: 222250,
          averageSpending: 185000,
          standardDeviation: 40000,
          comparisonCount: 12480,
          topPercentage: 25,
        },
        // 이번 달 요약
        monthlySummary: {
          totalSpending: 585800,
          petCount: 2,
          transactionCount: 47,
        },
        // 랭킹
        ranking: [
          {
            rank: 1,
            name: '김집사',
            imageUrl: 'https://placedog.net/200/200?id=1',
            totalAmount: 1040000,
            spending: 690000,
          },
          {
            rank: 2,
            name: '이집사',
            imageUrl: 'https://placedog.net/200/200?id=2',
            totalAmount: 427000,
            spending: 247000,
          },
          {
            rank: 3,
            name: '박집사',
            imageUrl: 'https://placedog.net/200/200?id=3',
            totalAmount: 203000,
            spending: 123000,
          },
        ],
      },
    }, { status: 200 });
  }),
];
