import { useState, useEffect, useRef } from 'react';
import { usePets } from '@/features/pet';
import { getPetDetail, getLifeCycleApi, getLifeCycleByPetIdApi, updateLifeCycleChecklistApi } from '@/features/group/api/pet';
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

  const fetchLifeCycle = async () => {
    const pet = pets.length > 0 ? pets[selectedPetIndex] : DUMMY_PET;
    if (!pet) return;

    // 실제 펫이 없으면 API 호출 없이 더미 데이터 사용
    if (pets.length === 0) {
      setLifeCycleData(DUMMY_LIFECYCLE_DATA);
      return;
    }

    setLcLoading(true);
    setLifeCycleData(null);
    try {
      let lcRes;
      if (pet.id) {
        lcRes = await getLifeCycleByPetIdApi(pet.id);
      } else {
        let birthdate: string | undefined;
        try {
          const detailRes = await getPetDetail(pet.id);
          birthdate = detailRes.data?.birthdate;
        } catch {}
        const age = birthdate ? calcAgeFromBirthdate(birthdate) : 2; 
        const breedParam = pet.breed?.trim() || '믹스';
        lcRes = await getLifeCycleApi(breedParam, age);
      }
      
      const isDirectFormat = 'lifeStages' in lcRes || 'currentStageName' in lcRes;
      const data = isDirectFormat ? (lcRes as unknown as LifeCycleResponse) : lcRes.data;
      
      if (!data || !data.lifeStages || data.lifeStages.length === 0) {
        setLifeCycleData(null); 
      } else {
        setLifeCycleData(data as LifeCycleResponse);
      }
    } catch (e) {
      console.error('[lifecycle fetch error]', e);
      setLifeCycleData(null);
    } finally {
      setLcLoading(false);
    }
  };

  const needsReset = useRef(true);

  useEffect(() => {
    needsReset.current = true;
    fetchLifeCycle();
  }, [selectedPetIndex, pets]);

  const updateChecklist = async (lifeStageId: number, category: string, isChecked: boolean) => {
    const pet = pets.length > 0 ? pets[selectedPetIndex] : null;
    if (!pet || !pet.id) return false;
    
    // 전체 체크리스트 객체 전송 (PUT 방식 전체 덮어쓰기 대비)
    let fullStatuses: { category: string; isChecked: boolean }[] = [];
    if (lifeCycleData) {
      const stage = lifeCycleData.lifeStages.find(s => s.lifeStageId === lifeStageId);
      if (stage) {
        fullStatuses = stage.checklist.map(item => ({
          category: item.category,
          // 변경 대상이면 최신 isChecked를, 아니면 원래 값을 넣습니다.
          isChecked: item.category === category ? isChecked : item.isChecked
        }));
      }
    }
    // 혹시 데이터를 못 찾아서 배열이 비었을 땐 fallback으로 하나만 보냄
    if (fullStatuses.length === 0) {
      fullStatuses = [{ category, isChecked }];
    }

    // 낙관적 업데이트(Optimistic Update): UI 반응을 즉시 반영
    const previousData = lifeCycleData;
    if (lifeCycleData) {
      const newData = { ...lifeCycleData };
      newData.lifeStages = newData.lifeStages.map(stage => {
        if (stage.lifeStageId === lifeStageId) {
          return {
            ...stage,
            checklist: stage.checklist.map(item => {
              if (item.category === category) {
                return { ...item, isChecked };
              }
              return item;
            })
          };
        }
        return stage;
      });
      setLifeCycleData(newData);
    }

    try {
      // API call to update checklist (백그라운드에서 조용히 처리)
      await updateLifeCycleChecklistApi(pet.id, lifeStageId, {
        statuses: fullStatuses
      });
      // API 호출 성공: 화면 깜빡임을 유발하는 fetchLifeCycle() 전체 조회를 생략합니다.
      return true;
    } catch (err) {
      console.error('[Checklist Update Failed]', err);
      // 실패 시 기존 상태로 원복(Rollback)
      if (previousData) {
        setLifeCycleData(previousData);
      }
      return false;
    }
  };

  useEffect(() => {
    if (lifeCycleData?.lifeStages && needsReset.current) {
      const index = lifeCycleData.lifeStages.findIndex(
        s => s.stageName.includes(lifeCycleData.currentStageName)
      );
      if (index !== -1) {
        setSelectedStageIndex(index);
      } else {
        setSelectedStageIndex(0);
      }
      needsReset.current = false;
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
    updateChecklist,
  };
};
