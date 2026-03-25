import { useState, useEffect } from 'react';
import { usePets } from '@/features/pet';
import { getPetDetail, getLifeCycleApi } from '@/features/group/api/pet';
import { LifeCycleResponse } from '@/features/group/types/pet';
import { DUMMY_PET, DUMMY_LIFECYCLE_DATA } from './constants';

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
  const [lifeCycleData, setLifeCycleData] = useState<LifeCycleResponse | null>(null);
  const [lcLoading, setLcLoading] = useState(false);
  const [selectedStageIndex, setSelectedStageIndex] = useState<number>(0);

  useEffect(() => {
    const pet = pets.length > 0 ? pets[selectedPetIndex] : DUMMY_PET;
    if (!pet) return;

    // 실제 펫이 없으면 API 호출 없이 더미 데이터 사용
    if (pets.length === 0) {
      setLifeCycleData(DUMMY_LIFECYCLE_DATA);
      return;
    }

    (async () => {
      setLcLoading(true);
      setLifeCycleData(null);
      try {
        let birthdate: string | undefined;
        try {
          const detailRes = await getPetDetail(pet.id);
          birthdate = detailRes.data?.birthdate;
        } catch {
          // 펫 상세 조회 실패 시 백업 방어
        }
        const age = birthdate ? calcAgeFromBirthdate(birthdate) : 2; 
        
        // breed 파라미터가 없으면(혹은 기타 등등) API에서 거부할 수 있으므로, 없으면 '믹스' 등으로 방어
        const breedParam = pet.breed?.trim() || '믹스';
        
        const lcRes = await getLifeCycleApi(breedParam, age);
        
        // 백엔드 반환 포맷이 { data: ... } 래퍼 구조인지, 아니면 직접 { currentStageName, lifeStages: [...] } 구조인지 확인
        const isDirectFormat = 'lifeStages' in lcRes || 'currentStageName' in lcRes;
        const data = isDirectFormat ? (lcRes as unknown as LifeCycleResponse) : lcRes.data;
        
        if (!data || !data.lifeStages || data.lifeStages.length === 0) {
          setLifeCycleData(null); // 더 이상 더미 데이터를 사용하지 않음
        } else {
          setLifeCycleData(data as LifeCycleResponse);
        }
      } catch (e) {
        console.error('[lifecycle fetch error]', e);
        setLifeCycleData(null); // 에러 시 null
      } finally {
        setLcLoading(false);
      }
    })();
  }, [selectedPetIndex, pets]);

  useEffect(() => {
    if (lifeCycleData?.lifeStages) {
      const index = lifeCycleData.lifeStages.findIndex(
        s => s.stageName.includes(lifeCycleData.currentStageName)
      );
      if (index !== -1) {
        setSelectedStageIndex(index);
      } else {
        setSelectedStageIndex(0);
      }
    }
  }, [lifeCycleData]);

  const stages = lifeCycleData?.lifeStages ?? [];
  const selectedStage = stages[selectedStageIndex] || null;
  const currentPet = pets.length > 0 ? pets[selectedPetIndex] : DUMMY_PET;

  return {
    pets,
    petsLoading,
    stickersLoading: false,
    selectedPetIndex,
    setSelectedPetIndex,
    lifeCycleData,
    lcLoading,
    selectedStageIndex,
    setSelectedStageIndex,
    stickerImageUrl: undefined,
    stages,
    selectedStage,
    currentPet,
  };
};
