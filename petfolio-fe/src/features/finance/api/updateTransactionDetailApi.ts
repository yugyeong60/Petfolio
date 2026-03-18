import { request } from '@/api/request';
import { ApiResponse } from '@/types/api';
import { TransactionDetailsRequest } from '../types/transactionDetail';

/**
 * 결제 상세 내역 수정 API (PUT)
 */
export const updateTransactionDetails = async (
  transactionId: number, 
  userId: number, 
  data: TransactionDetailsRequest
) => {
  return await request<ApiResponse<unknown>>(
    `/api/v1/transactions/${transactionId}/details?userId=${userId}`, 
    'PUT', 
    {
      body: data,
    }
  );
};
