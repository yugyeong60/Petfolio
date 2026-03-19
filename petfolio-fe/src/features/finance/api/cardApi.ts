import { request } from '@/api/request';
import { ApiResponse } from '@/types/api';
import { RegisterCardRequest } from '../types/card';

/**
 * 외부 은행 카드 연동 등록 API (Swagger 명세 기준)
 * 
 * @param data - { cardNo: string, cvc: string }
 * @returns 성공 시 200 OK 응답
 */
export const registerCard = async (data: RegisterCardRequest) => {
  return await request<ApiResponse<unknown>>(`/api/v1/cards`, 'POST', {
    body: data,
  });
};

