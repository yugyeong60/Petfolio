import { request } from '@/api/request';
import { ApiResponse } from '@/types/api';
import { CreateConsumableRequest, CreateConsumableResponse } from '../types/consumable';

/**
 * 도감(소비재) 생성 API (POST)
 * 
 * @param data - 생성할 소비재의 세부 정보
 * @returns 성공 시 생성된 소비재의 ID 데이터 반환
 */
export const createConsumable = async (data: CreateConsumableRequest) => {
  return await request<ApiResponse<CreateConsumableResponse>>(
    '/api/v1/consumables',
    'POST',
    {
      body: data,
    }
  );
};
