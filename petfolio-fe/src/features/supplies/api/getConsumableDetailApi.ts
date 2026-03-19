import { request } from '@/api/request';
import { ApiResponse } from '@/types/api';
import { ConsumableDetailData } from '../types/consumable';

/**
 * 도감(소비재) 상세 조회 API (GET)
 * 
 * @param consumableId - 소비재 ID (Path Parameter)
 * @returns 성공 시 특정 소비재의 상세 데이터 반환
 */
export const getConsumableDetail = async (consumableId: number) => {
  return await request<ApiResponse<ConsumableDetailData>>(
    `/api/v1/consumables/${consumableId}`,
    'GET'
  );
};
