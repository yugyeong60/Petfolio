import { request } from '@/api/request';
import { ApiResponse } from '@/types/api';
import { UpdateConsumableRequest } from '../types/consumable';

/**
 * 도감(소비재) 수정 API (PATCH)
 * 
 * @param consumableId - 수정할 소비재 ID
 * @param data - 수정할 내용이 담긴 객체
 * @returns 성공 시 빈 데이터 반환
 */
export const updateConsumable = async (consumableId: number, data: UpdateConsumableRequest) => {
  return await request<ApiResponse<Record<string, never>>>(
    `/api/v1/consumables/${consumableId}`,
    'PATCH',
    {
      body: data,
    }
  );
};
