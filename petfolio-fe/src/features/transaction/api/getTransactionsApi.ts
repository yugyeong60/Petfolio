import { request } from '@/api/request';
import { ApiResponse } from '@/types/api';
import { TransactionListResponse } from '../types/transaction';

export const getTransactions = async (cardId: number) => {
  return await request<ApiResponse<TransactionListResponse>>(
    `/api/v1/transactions/${cardId}/transactions`,
    'GET'
  );
};
