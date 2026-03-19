import { request } from '@/api/request';
import { ApiResponse } from '@/types/api';
import { CategoryItem } from '../types/category';

/**
 * 전체 카테고리 조회 API (GET)
 * 
 * @returns 모든 거래 카테고리 목록 데이터
 */
export const getCategories = async () => {
  return await request<ApiResponse<CategoryItem[]>>(
    '/api/v1/categories',
    'GET'
  );
};
