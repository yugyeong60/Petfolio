import { request } from '@/api/request';
import { ApiResponse } from '@/types/api';
import { TransactionListResponse } from '../types/transaction';

/**
 * 특정 카드의 거래 내역 목록 조회 API (GET)
 * 
 * @param cardId - 조회할 카드의 ID (Path Variable)
 * @returns 성공 시 거래 내역 리스트와 다음 페이지 존재 여부 (content, hasNext) 반환
 */
export const getTransactions = async (cardId: number) => {
  return await request<ApiResponse<TransactionListResponse>>(
    `/api/v1/transactions/${cardId}/transactions`,
    'GET'
  );
};
