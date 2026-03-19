import { request } from '@/api/request';
import { ApiResponse } from '@/types/api';
import { CardItem } from '../types/card';

/**
 * 연동된 카드 목록 조회 API (GET)
 *
 * @returns 성공 시 연동된 카드 목록 데이터
 */
export const getCardList = async () => {
  return await request<ApiResponse<CardItem[]>>(
    '/api/v1/cards',
    'GET'
  );
};
