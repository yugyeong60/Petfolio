import { useState, useEffect } from 'react';
import { usePets } from '@/features/pet';
import { getPetDetail, getLifeCycleApi } from '@/features/group/api/pet';
import { getPetsStikers } from '@/features/user/api/myPetsStiker';
import { LifeCycleResponse } from '@/features/group/types/pet';
import { PetsStikers } from '@/features/user/types/myPetsStiker';
import { DUMMY_PET, DUMMY_STICKER, DUMMY_LIFECYCLE_DATA, BODY_PARTS } from './constants';

function calcAgeFromBirthdate(birthdate: string): number {
  const birth = new Date(birthdate);
  const now   = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) {
    age -= 1;
  }
  return Math.max(0, age);
}

export const useLifeCycleData = () => {
  const { pets, loading: petsLoading } = usePets();

  const [selectedPetIndex, setSelectedPetIndex] = useState(0);
  const [stickers, setStickers] = useState<PetsStikers[]>([]);
  const [stickersLoading, setStickersLoading] = useState(true);
  
  const [lifeCycleData, setLifeCycleData] = useState<LifeCycleResponse | null>(null);
  const [lcLoading, setLcLoading] = useState(false);

  // Modal selection
  const [selectedPartKey, setSelectedPartKey] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await getPetsStikers();
        setStickers(res.data?.length ? res.data : [DUMMY_STICKER]);
      } catch (e) {
        console.error('[stickers fetch error]', e);
        setStickers([DUMMY_STICKER]);
      } finally {
        setStickersLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    const pet = pets.length > 0 ? pets[selectedPetIndex] : DUMMY_PET;
    if (!pet) return;

    (async () => {
      setLcLoading(true);
      setLifeCycleData(null);
      try {
        const detailRes = await getPetDetail(pet.id);
        const birthdate  = detailRes.data?.birthdate;
        const age        = birthdate ? calcAgeFromBirthdate(birthdate) : 2; 
        const lcRes      = await getLifeCycleApi(pet.breed, age);
        const data       = lcRes.data;
        
        // 데이터가 아예 없거나 lifeStages 배열이 비어있으면 더미 데이터 사용
        if (!data || !data.lifeStages || data.lifeStages.length === 0) {
          setLifeCycleData(DUMMY_LIFECYCLE_DATA);
        } else {
          setLifeCycleData(data);
        }
      } catch (e) {
        console.error('[lifecycle fetch error]', e);
        setLifeCycleData(DUMMY_LIFECYCLE_DATA);
      } finally {
        setLcLoading(false);
      }
    })();
  }, [selectedPetIndex, pets]);

  const stickerImageUrl = stickers.length > 0 ? stickers[0].image_url : undefined;
  const stages = lifeCycleData?.lifeStages ?? [];
  const visibleParts = BODY_PARTS.filter((_, i) => i < stages.length);
  const selectedPartIndex = selectedPartKey ? visibleParts.findIndex(p => p.key === selectedPartKey) : -1;
  const selectedStage = selectedPartIndex >= 0 ? stages[selectedPartIndex] : null;
  const currentPet = pets.length > 0 ? pets[selectedPetIndex] : DUMMY_PET;

  return {
    pets,
    petsLoading,
    stickersLoading,
    selectedPetIndex,
    setSelectedPetIndex,
    lifeCycleData,
    lcLoading,
    selectedPartKey,
    setSelectedPartKey,
    stickerImageUrl,
    stages,
    visibleParts,
    selectedStage,
    currentPet,
  };
};
