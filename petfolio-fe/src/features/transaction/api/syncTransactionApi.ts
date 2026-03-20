import { request } from '@/api/request';
import { ApiResponse } from '@/types/api';

export const syncTransactions = async (cardId: number) => {
  return await request<ApiResponse<number>>(
    `/api/v1/transactions/sync?cardId=${cardId}`,
    'POST',
    {

      body: {},
    }
  );
};
