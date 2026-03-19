import { request } from '@/api/request';
import { ApiResponse } from '@/types/api';
import { ConsumableItem } from '../types/consumable';

/**
 * 도감(소비재) 목록 조회 API (GET)
 * 
 * @returns 성공 시 소비재 목록 데이터 반환
 */
export const getConsumables = async () => {
  return await request<ApiResponse<ConsumableItem[]>>(
    '/api/v1/consumables',
    'GET'
  );
};
