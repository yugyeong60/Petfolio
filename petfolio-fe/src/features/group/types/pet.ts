// ==========================================
// 반려동물 등록 API 타입
// ==========================================

export interface PetRegisterRequest {
    name: string;
    gender: 'MALE' | 'FEMALE';
    species: 'DOG' | 'CAT';
    breed: string;
    birthdate: string;
    weight: number;
    memo: string;
    is_neutered: boolean;
}

export interface PetRegisterResponse {
    status: number;
    message: string;
    data: {
        id: number;
        name: string;
        species: 'DOG' | 'CAT';
        breed: string;
        gender: 'MALE' | 'FEMALE';
        weight: number;
    };
}
