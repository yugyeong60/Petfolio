export interface Pet {
  id: number;
  name: string;
  species: 'DOG' | 'CAT';
  breed: string;
  gender: 'MALE' | 'FEMALE';
  weight: number;
  stickerUrl?: string;
}
