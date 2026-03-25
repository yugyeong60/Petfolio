import { PetsStikers } from '@/features/user/types/myPetsStiker'
import { ApiResponse } from '@/types/api'

export const getPetsStikers = async (petId: number): Promise<ApiResponse<PetsStikers[]>> => {
  const res = await fetch(`/api/v1/stickers/${petId}/image`, {
    method: 'GET',
    credentials: 'include',
  });
  if (!res.ok) {
    // 404 등은 스티커가 아직 없는 것 — 빈 배열 반환
    return { status: res.status, message: '', data: [] } as ApiResponse<PetsStikers[]>;
  }
  return await res.json();
};