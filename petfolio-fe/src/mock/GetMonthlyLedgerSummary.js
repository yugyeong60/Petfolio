import { http, HttpResponse } from 'msw';

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

export const handlers = [
  /**
   * 월간 가계부 조회 Mock API (GET)
   */
  http.get(`${BASE_URL}/api/v1/transactions/ledger/monthly/summary`, async ({ request }) => {
    const url = new URL(request.url);
    const year = url.searchParams.get('year');
    const month = url.searchParams.get('month');

    if (!year || !month) {
      return HttpResponse.json(
        { status: 400, message: "year, month parameters are required.", data: null },
        { status: 400 }
      );
    }

    // month 포맷팅 (01~12)
    const formattedMonth = month.padStart(2, '0');
    
    // 명세서 상 Response Body 내용 반환
    return HttpResponse.json(
      { 
        status: 200, 
        message: "조회 성공", 
        data: {
          yearMonth: `${year}-${formattedMonth}`,
          monthlyTotalExpense: 150000,
          days: [
            {
              date: `${year}-${formattedMonth}-01`,
              dailyTotal: 50000
            },
            {
              date: `${year}-${formattedMonth}-15`,
              dailyTotal: 30000
            },
            {
              date: `${year}-${formattedMonth}-18`,
              dailyTotal: 70000
            }
          ]
        }
      },
      { status: 200 }
    );
  }),
];
