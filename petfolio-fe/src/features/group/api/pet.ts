import { request } from '@/api/request';
import { PetRegisterItem, PetRegisterResponse } from '../types/pet';

/** 반려동물 등록 — POST /api/v1/pets (배열로 여러 마리 등록 가능) */
export const registerPet = async (data: PetRegisterItem[]): Promise<PetRegisterResponse> => {
    return request<PetRegisterResponse, PetRegisterItem[]>(
        '/api/v1/pets',
        'POST',
        { body: data }
    );
};
