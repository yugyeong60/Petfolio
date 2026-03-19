import { request } from '@/api/request';
import { ApiResponse } from '@/types/api';
import { UpdatePetExpenseRequest } from '../types/transactionDetail';

/**
 * 반려 동물 지출 여부 수정 API (PATCH)
 * 
 * @param transactionId - 거래 ID (Path Variable)
 * @param data - { isPetExpense: boolean }
 * @returns 성공 시 빈 객체(data: {}) 반환
 */
export const updatePetExpense = async (transactionId: number, data: UpdatePetExpenseRequest) => {
  return await request<ApiResponse<unknown>>(
    `/api/v1/transactions/${transactionId}/pet-expense`,
    'PATCH',
    {
      body: data,
    }
  );
};
