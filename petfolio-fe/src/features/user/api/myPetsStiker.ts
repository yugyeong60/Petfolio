import { request } from '@/api/request';
import { PetsStikers } from '@/features/user/types/myPetsStiker'
import { ApiResponse } from '@/types/api'

export const getPetsStikers = async () => {
  return await request<ApiResponse<PetsStikers[]>>('/api/v1/stickers', 'GET');
};