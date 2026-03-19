import { request } from '@/api/request';
import { ApiResponse } from '@/types/api';

/**
 * 외부 은행 거래 내역 수동 동기화 API
 *
 * @param cardId - 카드 ID (Query Parameter)
 * @returns 성공 시 동기화 결과 데이터 (개수 등)
 */
export const syncTransactions = async (cardId: number) => {
  return await request<ApiResponse<number>>(
    `/api/v1/transactions/sync?cardId=${cardId}`,
    'POST',
    {
      // 별도의 Request Body가 명세되어 있지 않으므로 빈 객체 전송
      body: {},
    }
  );
};

