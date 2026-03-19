import { request } from '@/api/request';
import { PetRegisterRequest, PetRegisterResponse } from '../types/pet';

/** 반려동물 등록 — POST /api/v1/pets */
export const registerPet = async (data: PetRegisterRequest): Promise<PetRegisterResponse> => {
    return request<PetRegisterResponse, PetRegisterRequest>(
        '/api/v1/pets',
        'POST',
        { body: data }
    );
};
