import { request } from '@/api/request';
import { PetRegisterItem, PetRegisterResponse } from '../types/pet';

export const registerPet = async (data: PetRegisterItem[]): Promise<PetRegisterResponse> => {
    return request<PetRegisterResponse, PetRegisterItem[]>(
        '/api/v1/pets',
        'POST',
        { body: data }
    );
};
