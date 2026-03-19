import { request } from '@/api/request';
import { ApiResponse } from '@/types/api';

/**
 * 도감(소비재) 삭제 API (DELETE)
 * 
 * @param consumableId - 삭제할 소비재 ID
 * @returns 성공 시 응답 (데이터는 빈 객체)
 */
export const deleteConsumable = async (consumableId: number) => {
  return await request<ApiResponse<Record<string, never>>>(
    `/api/v1/consumables/${consumableId}`,
    'DELETE'
  );
};
