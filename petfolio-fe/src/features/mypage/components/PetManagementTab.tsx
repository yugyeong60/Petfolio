import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import Lottie from 'lottie-react';
import { ListRow } from '@/shared/components/common/ListRow';
import { Badge } from '@/shared/components/common/Badge';
import { Button } from '@/shared/components/common/Button';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { getPetDetail, deletePet, updatePet } from '@/features/group/api/pet';
import { postPetsPicture } from '@/features/user/api/petsPicture';
import { deletePetImage } from '@/features/user/api/deletePetImage';
import { usePets } from '@/features/pet';
import ConfirmModal from '@/shared/components/common/ConfirmModal';
import type { PetItem, PetDetailData, UpdatePetRequest } from '@/features/group/types/pet';
import type { PetView } from '../types';
import happyDogAnimation from '@/shared/components/lottle/Happy Dog.json';
import blinkingKittyAnimation from '@/shared/components/lottle/Blinking Kitty.json';

export function PetManagementTab() {
  const router = useRouter();
  const { pets: globalPets, refresh: refreshPetContext } = usePets();
  const [petView, setPetView] = useState<PetView>('list');
  const [selectedPet, setSelectedPet] = useState<PetDetailData | null>(null);
  const [pets, setPets] = useState<PetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<UpdatePetRequest>({});
  const [deleteTarget, setDeleteTarget] = useState<PetDetailData | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ─── 반려동물 목록: PetContext와 동기화 ───
  useEffect(() => {
    setPets(globalPets as PetItem[]);
    setLoading(false);
  }, [globalPets]);

  // ─── 상세 조회 ───
  const handleSelectPet = async (pet: PetItem) => {
    try {
      const res = await getPetDetail(pet.id);
      setSelectedPet(res.data);
      setImageUrl(null);
      setEditing(false);
      setPetView('detail');
    } catch (err) {
      console.error('[반려동물 상세 조회 실패]', err);
    }
  };

  // ─── 삭제 ───
  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleteTarget(null);
    try {
      await deletePet(deleteTarget.id);
      setPets(prev => prev.filter(p => p.id !== deleteTarget.id));
      setSelectedPet(null);
      setPetView('list');
      await refreshPetContext();
    } catch (err) {
      console.error('[반려동물 삭제 실패]', err);
    }
  };

  // ─── 수정 모드 진입 ───
  const startEditing = () => {
    if (!selectedPet) return;
    setEditForm({
      name: selectedPet.name,
      species: selectedPet.species,
      breed: selectedPet.breed,
      gender: selectedPet.gender,
      birthdate: selectedPet.birthdate,
      weight: selectedPet.weight,
      memo: selectedPet.memo,
      is_neutered: selectedPet.is_neutered,
    });
    setEditing(true);
  };

  // ─── 수정 저장 ───
  const handleSaveEdit = async () => {
    if (!selectedPet) return;
    try {
      await updatePet(selectedPet.id, editForm);
      // 상세 다시 조회
      const res = await getPetDetail(selectedPet.id);
      setSelectedPet(res.data);
      setEditing(false);
      await refreshPetContext();
    } catch (err) {
      console.error('[반려동물 수정 실패]', err);
    }
  };

  // ─── 이미지 업로드 ───
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedPet || !e.target.files?.[0]) return;
    try {
      const res = await postPetsPicture(selectedPet.id, e.target.files[0]);
      setImageUrl(res.data.url);
    } catch (err) {
      console.error('[이미지 업로드 실패]', err);
    }
  };

  // ─── 이미지 삭제 ───
  const handleDeleteImage = async () => {
    if (!selectedPet) return;
    try {
      await deletePetImage(selectedPet.id);
      setImageUrl(null);
    } catch (err) {
      console.error('[이미지 삭제 실패]', err);
    }
  };

  const handleBackToList = () => {
    setSelectedPet(null);
    setImageUrl(null);
    setEditing(false);
    setPetView('list');
  };

  /* ═══════════════════════════════════
     목록 뷰
     ═══════════════════════════════════ */
  if (petView === 'list') {
    return (
      <div className="flex flex-col gap-2">
        <div
          className="rounded-2xl overflow-hidden"
          style={{
            background: 'var(--color-pet-surface, #fff)',
            border: '1px solid var(--color-pet-border, #ede9e3)',
            boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
          }}
        >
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
              <ListRow
                key={pet.id}
                border="indented"
                verticalPadding="medium"
                withArrow
                withTouchEffect
                onClick={() => handleSelectPet(pet)}
                left={
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden"
                    style={{
                      background: pet.species === 'DOG'
                        ? 'rgba(194, 149, 106, 0.15)'
                        : 'rgba(106, 149, 194, 0.15)',
                    }}
                  >
                    <Lottie
                      animationData={pet.species === 'DOG' ? happyDogAnimation : blinkingKittyAnimation}
                      loop autoplay
                      style={{ width: 36, height: 36 }}
                    />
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
            ))
          )}
        </div>

        {/* 반려동물 추가 */}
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

  /* ═══════════════════════════════════
     상세 / 수정 뷰
     ═══════════════════════════════════ */
  if (petView === 'detail' && selectedPet) {
    const inputStyle: React.CSSProperties = {
      width: '100%',
      padding: '8px 10px',
      fontSize: '0.85rem',
      fontWeight: 600,
      borderRadius: '8px',
      border: '1.5px solid var(--color-pet-border, #ede9e3)',
      background: 'var(--color-pet-input-bg, #f8f7f5)',
      outline: 'none',
      color: 'var(--color-pet-text, #3d2c1e)',
      boxSizing: 'border-box',
    };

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

        {/* 펫 헤더 + 이미지 */}
        <div className="flex items-center justify-between px-5 pb-4 pt-2">
          <div className="flex items-center gap-3">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden cursor-pointer relative"
              style={{
                background: selectedPet.species === 'DOG'
                  ? 'rgba(194, 149, 106, 0.15)'
                  : 'rgba(106, 149, 194, 0.15)',
              }}
              onClick={() => fileInputRef.current?.click()}
              title="이미지 변경"
            >
              {imageUrl ? (
                <img src={imageUrl} alt={selectedPet.name} className="w-full h-full object-cover" />
              ) : (
                <Lottie
                  animationData={selectedPet.species === 'DOG' ? happyDogAnimation : blinkingKittyAnimation}
                  loop autoplay
                  style={{ width: 50, height: 50 }}
                />
              )}
              <div className="absolute inset-0 bg-black/0 hover:bg-black/20 flex items-center justify-center transition-colors rounded-full">
                <span className="opacity-0 hover:opacity-100 text-white text-sm">📷</span>
              </div>
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            <div className="flex flex-col gap-0.5">
              {editing ? (
                <input
                  value={editForm.name || ''}
                  onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                  style={{ ...inputStyle, fontSize: '0.95rem', fontWeight: 700 }}
                  placeholder="이름"
                />
              ) : (
                <Paragraph typography="t4" fontWeight="bold">
                  <Paragraph.Text>{selectedPet.name}</Paragraph.Text>
                </Paragraph>
              )}
              {editing ? (
                <input
                  value={editForm.breed || ''}
                  onChange={e => setEditForm(f => ({ ...f, breed: e.target.value }))}
                  style={{ ...inputStyle, marginTop: '4px' }}
                  placeholder="품종"
                />
              ) : (
                <Paragraph typography="t6" color="var(--color-pet-text-secondary, #8c7d6e)">
                  <Paragraph.Text>{selectedPet.breed}</Paragraph.Text>
                </Paragraph>
              )}
            </div>
          </div>

          {/* 수정 / 삭제 버튼 */}
          <div className="flex items-center gap-2">
            {imageUrl && (
              <Button size="small" color="dark" variant="weak" onClick={handleDeleteImage}
                htmlStyle={{ display: 'inline-flex', gap: '4px', fontSize: '0.78rem' }}>
                🗑 사진삭제
              </Button>
            )}
            {editing ? (
              <>
                <Button size="small" color="dark" variant="weak"
                  onClick={() => setEditing(false)}
                  htmlStyle={{ display: 'inline-flex', gap: '4px', fontSize: '0.78rem' }}>
                  취소
                </Button>
                <Button size="small" color="primary" variant="fill"
                  onClick={handleSaveEdit}
                  htmlStyle={{ display: 'inline-flex', gap: '4px', fontSize: '0.78rem' }}>
                  저장
                </Button>
              </>
            ) : (
              <>
                <Button size="small" color="dark" variant="weak"
                  onClick={startEditing}
                  htmlStyle={{ display: 'inline-flex', gap: '4px', fontSize: '0.78rem' }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                  </svg>
                  수정
                </Button>
                <Button size="small" color="danger" variant="weak"
                  onClick={() => setDeleteTarget(selectedPet)}
                  htmlStyle={{ display: 'inline-flex', gap: '4px', fontSize: '0.78rem' }}>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6"/>
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                    <path d="M10 11v6"/>
                    <path d="M14 11v6"/>
                  </svg>
                  삭제
                </Button>
              </>
            )}
          </div>
        </div>

        {/* 구분선 */}
        <div style={{ height: '1px', background: 'var(--color-pet-border, #ede9e3)', margin: '0 20px' }} />

        {/* 기본 정보 */}
        <div className="grid grid-cols-4 gap-0 px-5 py-4">
          {editing ? (
            <>
              {/* 생년월일 */}
              <div className="flex flex-col gap-1 col-span-2 pr-2">
                <Paragraph typography="t7" color="var(--color-pet-text-secondary, #8c7d6e)">
                  <Paragraph.Text>생년월일</Paragraph.Text>
                </Paragraph>
                <input
                  type="date"
                  value={editForm.birthdate || ''}
                  onChange={e => setEditForm(f => ({ ...f, birthdate: e.target.value }))}
                  style={inputStyle}
                />
              </div>
              {/* 성별 */}
              <div className="flex flex-col gap-1">
                <Paragraph typography="t7" color="var(--color-pet-text-secondary, #8c7d6e)">
                  <Paragraph.Text>성별</Paragraph.Text>
                </Paragraph>
                <select
                  value={editForm.gender || 'MALE'}
                  onChange={e => setEditForm(f => ({ ...f, gender: e.target.value as 'MALE' | 'FEMALE' }))}
                  style={inputStyle}
                >
                  <option value="MALE">수컷</option>
                  <option value="FEMALE">암컷</option>
                </select>
              </div>
              {/* 몸무게 */}
              <div className="flex flex-col gap-1 pl-2">
                <Paragraph typography="t7" color="var(--color-pet-text-secondary, #8c7d6e)">
                  <Paragraph.Text>몸무게</Paragraph.Text>
                </Paragraph>
                <input
                  type="number"
                  step="0.1"
                  value={editForm.weight ?? ''}
                  onChange={e => setEditForm(f => ({ ...f, weight: parseFloat(e.target.value) || 0 }))}
                  style={inputStyle}
                  placeholder="kg"
                />
              </div>
            </>
          ) : (
            [{
              label: '생년월일', value: selectedPet.birthdate || '-',
            }, {
              label: '성별', value: selectedPet.gender === 'MALE' ? '수컷' : '암컷',
            }, {
              label: '몸무게', value: `${selectedPet.weight}kg`,
            }, {
              label: '종', value: selectedPet.species === 'DOG' ? '강아지' : '고양이',
            }].map((info) => (
              <div key={info.label} className="flex flex-col gap-1">
                <Paragraph typography="t7" color="var(--color-pet-text-secondary, #8c7d6e)">
                  <Paragraph.Text>{info.label}</Paragraph.Text>
                </Paragraph>
                <Paragraph typography="t6" fontWeight="semibold">
                  <Paragraph.Text>{info.value}</Paragraph.Text>
                </Paragraph>
              </div>
            ))
          )}
        </div>

        {/* 구분선 */}
        <div style={{ height: '1px', background: 'var(--color-pet-border, #ede9e3)', margin: '0 20px' }} />

        {/* 건강 특이사항 */}
        <div className="px-5 py-4 flex flex-col gap-0">
          <Paragraph typography="t5" fontWeight="semibold" style={{ marginBottom: '8px' }}>
            <Paragraph.Text>건강 특이사항</Paragraph.Text>
          </Paragraph>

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
              editing ? (
                <select
                  value={editForm.is_neutered ? 'true' : 'false'}
                  onChange={e => setEditForm(f => ({ ...f, is_neutered: e.target.value === 'true' }))}
                  style={{ ...inputStyle, width: 'auto', padding: '4px 8px' }}
                >
                  <option value="true">완료</option>
                  <option value="false">미완</option>
                </select>
              ) : (
                <Badge size="small" color={selectedPet.is_neutered ? 'green' : 'grey'} variant="fill">
                  {selectedPet.is_neutered ? '완료' : '미완'}
                </Badge>
              )
            }
          />

          {editing ? (
            <div className="mt-2">
              <Paragraph typography="t6" style={{ marginBottom: '6px' }}>
                <Paragraph.Text>메모</Paragraph.Text>
              </Paragraph>
              <input
                type="text"
                value={editForm.memo || ''}
                onChange={e => setEditForm(f => ({ ...f, memo: e.target.value }))}
                style={inputStyle}
                placeholder="예: 알레르기 있음"
              />
            </div>
          ) : (
            <>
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
              {selectedPet.memo && (
                <div className="mt-2">
                  <Paragraph typography="t6" style={{ marginBottom: '6px' }}>
                    <Paragraph.Text>보유 질환</Paragraph.Text>
                  </Paragraph>
                  <Badge size="small" color="red" variant="fill">{selectedPet.memo}</Badge>
                </div>
              )}
            </>
          )}
        </div>

        {/* 삭제 확인 모달 */}
        {deleteTarget && (
          <ConfirmModal
            title={`${deleteTarget.name}을(를) 삭제하시겠어요?`}
            subtitle="삭제된 반려동물 정보는 복구할 수 없습니다."
            actions={[{ label: '삭제하기', danger: true, onClick: handleDeleteConfirm }]}
            onClose={() => setDeleteTarget(null)}
          />
        )}
      </div>
    );
  }

  return null;
}
