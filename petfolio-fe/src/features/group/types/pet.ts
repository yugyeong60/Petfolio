// ==========================================
// 반려동물 등록 API 타입
// ==========================================

export interface PetRegisterItem {
    name: string;
    gender: 'MALE' | 'FEMALE';
    species: 'DOG' | 'CAT';
    breed: string;
    birthdate: string;
    weight: number;
    memo: string;
    is_neutered: boolean;
}

/** 요청: 배열로 여러 마리 등록 가능 */
export type PetRegisterRequest = PetRegisterItem[];

export interface PetRegisterResponseItem {
    id: number;
    name: string;
    species: 'DOG' | 'CAT';
    breed: string;
    gender: 'MALE' | 'FEMALE';
    weight: number;
}

export interface PetRegisterResponse {
    status: number;
    message: string;
    data: PetRegisterResponseItem[];
}
