import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { ListRow } from '@/shared/components/common/ListRow';
import { Badge } from '@/shared/components/common/Badge';
import { Button } from '@/shared/components/common/Button';
import { Paragraph } from '@/shared/components/common/Paragraph';
import type { PetItem, PetDetailData } from '@/features/group/types/pet';
import type { PetView } from '../types';

// ─── Mock data (API 연동 전 임시 데이터) ───
const MOCK_PETS: PetItem[] = [
  { id: 1, name: '초코', species: 'DOG', breed: '말티즈', gender: 'MALE', weight: 4.2 },
  { id: 2, name: '나비', species: 'CAT', breed: '코리안숏헤어', gender: 'FEMALE', weight: 3.8 },
];

const MOCK_PET_DETAIL: Record<number, PetDetailData> = {
  1: {
    id: 1,
    name: '초코',
    gender: 'MALE',
    species: 'DOG',
    breed: '말티즈',
    birthdate: '2023-05-15',
    weight: 4.2,
    memo: '슬개골 탈구 주의',
    is_neutered: true,
    created_at: '2024-01-01',
  },
  2: {
    id: 2,
    name: '나비',
    gender: 'FEMALE',
    species: 'CAT',
    breed: '코리안숏헤어',
    birthdate: '2022-03-20',
    weight: 3.8,
    memo: '',
    is_neutered: true,
    created_at: '2024-01-02',
  },
};

export function PetManagementTab() {
  const router = useRouter();
  const [petView, setPetView] = useState<PetView>('list');
  const [selectedPet, setSelectedPet] = useState<PetDetailData | null>(null);
  
  // TODO: 실제 API 연동 시 getPets() / getPetDetail(petId) 호출로 교체
  const [pets] = useState<PetItem[]>(MOCK_PETS);

  const handleSelectPet = (pet: PetItem) => {
    // TODO: getPetDetail(pet.id) 호출 후 setSelectedPet(data)
    const detail = MOCK_PET_DETAIL[pet.id] ?? null;
    setSelectedPet(detail);
    setPetView('detail');
  };

  const handleBackToList = () => {
    setSelectedPet(null);
    setPetView('list');
  };

  if (petView === 'list') {
    return (
      <div className="flex flex-col gap-2">
        {/* 펫 목록 */}
        <div
          className="rounded-2xl overflow-hidden"
          style={{
            background: 'var(--color-pet-surface, #fff)',
            border: '1px solid var(--color-pet-border, #ede9e3)',
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          }}
        >
          {pets.map((pet) => (
            <ListRow
              key={pet.id}
              border="indented"
              verticalPadding="medium"
              withArrow
              withTouchEffect
              onClick={() => handleSelectPet(pet)}
              left={
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-xl flex-shrink-0"
                  style={{
                    background: pet.species === 'DOG'
                      ? 'rgba(194, 149, 106, 0.15)'
                      : 'rgba(106, 149, 194, 0.15)',
                    color: pet.species === 'DOG' ? '#c2956a' : '#6a95c2',
                  }}
                >
                  {pet.species === 'DOG' ? '🐶' : '🐱'}
                </div>
              }
              contents={
                <div className="flex flex-col gap-0.5">
                  <Paragraph typography="t5" fontWeight="semibold">
                    <Paragraph.Text>{pet.name}</Paragraph.Text>
                  </Paragraph>
                  <Paragraph typography="t7" color="var(--color-pet-text-secondary, #8c7d6e)">
                    <Paragraph.Text>
                      {pet.breed} · {pet.gender === 'MALE' ? '수컷' : '암컷'} · {pet.weight}kg
                    </Paragraph.Text>
                  </Paragraph>
                </div>
              }
            />
          ))}

          {/* 빈 상태 */}
          {pets.length === 0 && (
            <div className="py-10 text-center">
              <p className="text-[0.85em]" style={{ color: 'var(--color-pet-text-muted, #b0a090)' }}>
                등록된 반려동물이 없습니다
              </p>
            </div>
          )}
        </div>

        {/* 반려동물 추가 버튼 */}
        <button
          className="w-full rounded-2xl py-4 flex items-center justify-center gap-2 text-[0.88em] font-semibold cursor-pointer border-none font-[inherit] transition-all duration-200"
          style={{
            background: 'transparent',
            border: '2px dashed var(--color-pet-border, #ede9e3)',
            color: 'var(--color-pet-text-secondary, #8c7d6e)',
          }}
          onClick={() => router.push('/onboarding/step2?from=mypage')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          반려동물 추가
        </button>
      </div>
    );
  }

  if (petView === 'detail' && selectedPet) {
    return (
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: 'var(--color-pet-surface, #fff)',
          border: '1px solid var(--color-pet-border, #ede9e3)',
          boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        }}
      >
        {/* 뒤로 가기 */}
        <button
          onClick={handleBackToList}
          className="flex items-center gap-1.5 px-5 pt-4 pb-2 border-none bg-transparent cursor-pointer font-[inherit] text-[0.8em] font-semibold transition-colors duration-150"
          style={{ color: 'var(--color-pet-text-secondary, #8c7d6e)' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          목록으로
        </button>

        {/* 펫 헤더 */}
        <div className="flex items-center justify-between px-5 pb-4 pt-2">
          <div className="flex items-center gap-3">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center text-2xl flex-shrink-0"
              style={{
                background: selectedPet.species === 'DOG'
                  ? 'rgba(194, 149, 106, 0.15)'
                  : 'rgba(106, 149, 194, 0.15)',
              }}
            >
              {selectedPet.species === 'DOG' ? '🐶' : '🐱'}
            </div>
            <div className="flex flex-col gap-0.5">
              <Paragraph typography="t4" fontWeight="bold">
                <Paragraph.Text>{selectedPet.name}</Paragraph.Text>
              </Paragraph>
              <Paragraph typography="t6" color="var(--color-pet-text-secondary, #8c7d6e)">
                <Paragraph.Text>{selectedPet.breed}</Paragraph.Text>
              </Paragraph>
            </div>
          </div>

          {/* 수정 / 삭제 버튼 */}
          <div className="flex items-center gap-2">
            <Button
              size="small"
              color="dark"
              variant="weak"
              onClick={() => { /* TODO: 수정 연동 */ }}
              htmlStyle={{ display: 'inline-flex', gap: '4px', fontSize: '0.78rem' }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              수정
            </Button>
            <Button
              size="small"
              color="danger"
              variant="weak"
              onClick={() => { /* TODO: 삭제 연동 */ }}
              htmlStyle={{ display: 'inline-flex', gap: '4px', fontSize: '0.78rem' }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                <path d="M10 11v6"/>
                <path d="M14 11v6"/>
              </svg>
              삭제
            </Button>
          </div>
        </div>

        {/* 구분선 */}
        <div style={{ height: '1px', background: 'var(--color-pet-border, #ede9e3)', margin: '0 20px' }} />

        {/* 기본 정보 카드 */}
        <div className="grid grid-cols-4 gap-0 px-5 py-4">
          {[
            { label: '생년월일', value: selectedPet.birthdate || '-' },
            { label: '성별', value: selectedPet.gender === 'MALE' ? '수컷' : '암컷' },
            { label: '몸무게', value: `${selectedPet.weight}kg` },
            { label: '종', value: selectedPet.species === 'DOG' ? '강아지' : '고양이' },
          ].map((info) => (
            <div key={info.label} className="flex flex-col gap-1">
              <Paragraph typography="t7" color="var(--color-pet-text-secondary, #8c7d6e)">
                <Paragraph.Text>{info.label}</Paragraph.Text>
              </Paragraph>
              <Paragraph typography="t6" fontWeight="semibold">
                <Paragraph.Text>{info.value}</Paragraph.Text>
              </Paragraph>
            </div>
          ))}
        </div>

        {/* 구분선 */}
        <div style={{ height: '1px', background: 'var(--color-pet-border, #ede9e3)', margin: '0 20px' }} />

        {/* 건강 특이사항 */}
        <div className="px-5 py-4 flex flex-col gap-0">
          <Paragraph typography="t5" fontWeight="semibold" style={{ marginBottom: '8px' }}>
            <Paragraph.Text>건강 특이사항</Paragraph.Text>
          </Paragraph>

          {/* 중성화 */}
          <ListRow
            border="none"
            verticalPadding="small"
            horizontalPadding="small"
            contents={
              <Paragraph typography="t6">
                <Paragraph.Text>중성화</Paragraph.Text>
              </Paragraph>
            }
            right={
              <Badge size="small" color={selectedPet.is_neutered ? 'green' : 'grey'} variant="fill">
                {selectedPet.is_neutered ? '완료' : '미완'}
              </Badge>
            }
          />

          {/* 예방접종 */}
          <ListRow
            border="indented"
            verticalPadding="small"
            horizontalPadding="small"
            contents={
              <Paragraph typography="t6">
                <Paragraph.Text>예방접종</Paragraph.Text>
              </Paragraph>
            }
            right={
              <Badge size="small" color="green" variant="fill">완료</Badge>
            }
          />

          {/* 보유 질환 */}
          {selectedPet.memo && (
            <div className="mt-2">
              <Paragraph typography="t6" style={{ marginBottom: '6px' }}>
                <Paragraph.Text>보유 질환</Paragraph.Text>
              </Paragraph>
              <Badge size="small" color="red" variant="fill">{selectedPet.memo}</Badge>
            </div>
          )}
        </div>
      </div>
    );
  }

  return null;
}
