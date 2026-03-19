import { request } from '@/api/request';
import { ApiResponse } from '@/types/api';
import { TransactionDetailsRequest } from '../types/transactionDetail';

/**
 * 거래 내역 상세 저장 API (POST)
 */
export const saveTransactionDetails = async (
  transactionId: number, 
  userId: number, 
  data: TransactionDetailsRequest
) => {
  return await request<ApiResponse<unknown>>(
    `/api/v1/transactions/${transactionId}/details?userId=${userId}`, 
    'POST', 
    {
      body: data,
    }
  );
};
