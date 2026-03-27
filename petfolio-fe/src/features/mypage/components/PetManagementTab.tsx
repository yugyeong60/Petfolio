import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Image from 'next/image';
import { ListRow } from '@/shared/components/common/ListRow';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { getPetDetail } from '@/features/group/api/pet';
import { usePets } from '@/features/pet';
import type { PetItem, PetDetailData } from '@/features/group/types/pet';
import type { PetView } from '../types';
import { PetDetailView } from './PetDetailView';
import dogDefaultImg from '@/shared/components/ui/default/dog_default.png';
import catDefaultImg from '@/shared/components/ui/default/cat_default.png';

export function PetManagementTab() {
  const router = useRouter();
  const { pets: globalPets, refresh: refreshPetContext } = usePets();
  const [petView, setPetView] = useState<PetView>('list');
  const [selectedPet, setSelectedPet] = useState<PetDetailData | null>(null);
  const [pets, setPets] = useState<PetItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const enrichWithImages = async () => {
      const enriched = await Promise.all(
        globalPets.map(async (p) => {
          try {
            const res = await getPetDetail(p.id);
            return { ...p, imageUrl: res.data?.image_url || undefined } as PetItem;
          } catch {
            return p as PetItem;
          }
        })
      );
      setPets(enriched);
      setLoading(false);
    };

    if (globalPets.length > 0) {
      enrichWithImages();
    } else {
      setTimeout(() => {
        setPets([]);
        setLoading(false);
      }, 0);
    }
  }, [globalPets, refreshPetContext]);

  const handleSelectPet = async (pet: PetItem) => {
    try {
      const res = await getPetDetail(pet.id);
      setSelectedPet(res.data);
      setPetView('detail');
    } catch (err) {
      console.error('[반려동물 상세 조회 실패]', err);
    }
  };

  const handleBackToList = () => {
    setSelectedPet(null);
    setPetView('list');
  };

  /* ═══════ 목록 뷰 ═══════ */
  if (petView === 'list') {
    return (
      <div className="flex flex-col gap-2">
        <div className="rounded-2xl overflow-hidden"
          style={{ background: 'var(--color-pet-surface, #fff)', border: '1px solid var(--color-pet-border, #ede9e3)', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          {loading ? (
            <div className="py-10 text-center">
              <Paragraph typography="t6" color="var(--color-pet-text-secondary, #8c7d6e)">
                <Paragraph.Text>불러오는 중...</Paragraph.Text>
              </Paragraph>
            </div>
          ) : pets.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-[0.85em]" style={{ color: 'var(--color-pet-text-muted, #b0a090)' }}>
                등록된 반려동물이 없습니다
              </p>
            </div>
          ) : (
            pets.map((pet) => (
              <ListRow key={pet.id} border="indented" verticalPadding="medium" withArrow withTouchEffect
                onClick={() => handleSelectPet(pet)}
                left={
                  <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden"
                    style={{ background: pet.imageUrl ? 'transparent' : (pet.species === 'DOG' ? 'rgba(194, 149, 106, 0.15)' : 'rgba(106, 149, 194, 0.15)') }}>
                    {pet.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={pet.imageUrl} alt={pet.name} className="w-full h-full object-cover" />
                    ) : (
                      <Image
                        src={pet.species === 'DOG' ? dogDefaultImg : catDefaultImg}
                        alt={pet.name}
                        width={36}
                        height={36}
                        className="object-contain"
                      />
                    )}
                  </div>
                }
                contents={
                  <div className="flex flex-col gap-0.5">
                    <Paragraph typography="t5" fontWeight="semibold"><Paragraph.Text>{pet.name}</Paragraph.Text></Paragraph>
                    <Paragraph typography="t7" color="var(--color-pet-text-secondary, #8c7d6e)">
                      <Paragraph.Text>{pet.breed} · {pet.gender === 'MALE' ? '수컷' : '암컷'} · {pet.weight}kg</Paragraph.Text>
                    </Paragraph>
                  </div>
                }
              />
            ))
          )}
        </div>

        <button
          className="w-full rounded-2xl py-4 flex items-center justify-center gap-2 text-[0.88em] font-semibold cursor-pointer border-none font-[inherit] transition-all duration-200"
          style={{ background: 'transparent', border: '2px dashed var(--color-pet-border, #ede9e3)', color: 'var(--color-pet-text-secondary, #8c7d6e)' }}
          onClick={() => router.push('/onboarding/step2?from=mypage')}>
          ＋ 반려동물 추가
        </button>
      </div>
    );
  }

  /* ═══════ 상세 / 수정 뷰 ═══════ */
  if (petView === 'detail' && selectedPet) {
    return (
      <PetDetailView
        pet={selectedPet}
        onBack={handleBackToList}
        onDeleted={async () => {
          setPets(prev => prev.filter(p => p.id !== selectedPet.id));
          setSelectedPet(null);
          setPetView('list');
          await refreshPetContext();
        }}
        onUpdated={() => refreshPetContext()}
      />
    );
  }

  return null;
}
