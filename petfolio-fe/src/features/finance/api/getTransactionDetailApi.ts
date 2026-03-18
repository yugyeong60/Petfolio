import { request } from '@/api/request';
import { ApiResponse } from '@/types/api';
import { TransactionDetailData } from '../types/transactionDetail';

/**
 * 거래 내역 상세 조회 API (GET)
 * 
 * @param transactionId - 거래 ID (Path Variable)
 * @returns 성공 시 거래 상세 내역 데이터
 */
export const getTransactionDetail = async (transactionId: number) => {
  return await request<ApiResponse<TransactionDetailData>>(
    `/api/v1/transactions/${transactionId}/details`, 
    'GET'
  );
};
