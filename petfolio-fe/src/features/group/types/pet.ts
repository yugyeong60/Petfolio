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

export interface PetItem {
    id: number;
    name: string;
    species: 'DOG' | 'CAT';
    breed: string;
    gender: 'MALE' | 'FEMALE';
    weight: number;
}

export interface GeneratePetImageRequest {
    petId: number;
    breed: string;
    imageUrl: string;
}

export interface PetDetailData extends PetRegisterItem {
    id: number;
    created_at: string;
}

export type UpdatePetRequest = Partial<PetRegisterItem>;




