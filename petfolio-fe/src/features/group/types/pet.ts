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
