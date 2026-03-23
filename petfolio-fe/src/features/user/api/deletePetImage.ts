import { request } from '@/api/request';
import { ApiResponse } from '@/types/api';

/** 반려동물 이미지 삭제 — DELETE /api/v1/pets/{petId}/image */
export const deletePetImage = async (petId: number): Promise<ApiResponse<Record<string, never>>> => {
  return await request<ApiResponse<Record<string, never>>>(
    `/api/v1/pets/${petId}/image`,
    'DELETE',
  );
};
