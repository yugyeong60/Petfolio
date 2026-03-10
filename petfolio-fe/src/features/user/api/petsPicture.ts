import { request } from '@/api/request';
import { PetsPicture } from '@/features/user/types/petsPicture'
import { ApiResponse } from '@/types/api'

export const postPetsPicture = async() => {
    return await request<ApiResponse<PetsPicture>>
}