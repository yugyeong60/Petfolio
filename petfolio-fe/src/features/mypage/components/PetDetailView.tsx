import React, { useState, useRef, useEffect } from 'react';
import Lottie from 'lottie-react';
import Image from 'next/image';
import { Badge } from '@/shared/components/common/Badge';
import { Button } from '@/shared/components/common/Button';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { getPetDetail, deletePet, updatePet } from '@/features/group/api/pet';
import { usePets } from '@/features/pet/context/PetContext';
import { deletePetImage } from '@/features/user/api/deletePetImage';
import ConfirmModal from '@/shared/components/common/ConfirmModal';
import type { PetDetailData, UpdatePetRequest } from '@/features/group/types/pet';
import happyDogAnimation from '@/shared/components/lottle/Happy Dog.json';
import blinkingKittyAnimation from '@/shared/components/lottle/Blinking Kitty.json';
import hospitalImg from '@/shared/components/ui/category/hospital.png';

interface PetDetailViewProps {
  pet: PetDetailData;
  onBack: () => void;
  onDeleted: () => void;
  onUpdated: () => void;
}

export const PetDetailView: React.FC<PetDetailViewProps> = ({ pet, onBack, onDeleted, onUpdated }) => {
  const [selectedPet, setSelectedPet] = useState<PetDetailData>(pet);
  const [imageUrl, setImageUrl] = useState<string | null>(pet.image_url || pet.imageUrl || null);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<UpdatePetRequest>({});
  const [weightInputStr, setWeightInputStr] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<PetDetailData | null>(null);
  const [deletingImage, setDeletingImage] = useState(false);
  const [memoTagInput, setMemoTagInput] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // PetContext에서 스티커 관련 전역 상태 사용
  const { uploadSticker, stickerStatus, getOriginalImage, fetchStickers } = usePets();
  const currentStickerStatus = stickerStatus[selectedPet.id] || 'idle';

  // 상세 조회의 imageUrl(실물 사진)을 우선 사용
  // Context 스티커 이미지는 다른 곳(가계부 등)에서 카테고리별로 사용

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 14px', fontSize: '0.85rem', fontWeight: 600,
    borderRadius: '12px', border: '1.5px solid var(--color-pet-border, #ede9e3)',
    background: 'var(--color-pet-input-bg, #f8f7f5)', outline: 'none',
    color: 'var(--color-pet-text, #3d2c1e)', boxSizing: 'border-box',
    transition: 'border-color 0.2s',
  };

  const startEditing = () => {
    setEditForm({
      name: selectedPet.name, species: selectedPet.species,
      breed: selectedPet.breed, gender: selectedPet.gender,
      birthdate: selectedPet.birthdate, weight: selectedPet.weight,
      memo: selectedPet.memo, is_neutered: selectedPet.is_neutered,
    });
    setWeightInputStr(String(selectedPet.weight ?? ''));
    setEditing(true);
  };

  const handleSaveEdit = async () => {
    try {
      await updatePet(selectedPet.id, editForm);
      const res = await getPetDetail(selectedPet.id);
      setSelectedPet(res.data);
      if (res.data.image_url) setImageUrl(res.data.image_url);
      setEditing(false);
      onUpdated();
    } catch (err) {
      console.error('[반려동물 수정 실패]', err);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleteTarget(null);
    try {
      await deletePet(deleteTarget.id);
      onDeleted();
    } catch (err) {
      console.error('[반려동물 삭제 실패]', err);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files?.[0]) return;
    await uploadSticker(selectedPet.id, e.target.files[0]);
  };

  const handleDeleteImage = async () => {
    try {
      setDeletingImage(false);
      await deletePetImage(selectedPet.id);
      setImageUrl(null);
      await fetchStickers(selectedPet.id);
    } catch (err) {
      console.error('[이미지 삭제 실패]', err);
    }
  };

  const isDog = selectedPet.species === 'DOG';
  const genderLabel = selectedPet.gender === 'MALE' ? '수컷' : '암컷';

  const infoItems = [
    { label: '생년월일', value: selectedPet.birthdate || '-' },
    { label: '성별', value: genderLabel },
    { label: '몸무게', value: `${selectedPet.weight}kg` },
    { label: '종', value: selectedPet.breed || '-' },
  ];

  return (
    <div className="flex flex-col gap-3">

      {/* ─── 뒤로 가기 ─── */}
      <button onClick={onBack}
        className="flex items-center gap-1 px-1 py-1 border-none bg-transparent cursor-pointer font-[inherit] text-[0.82rem] font-semibold transition-all duration-150 hover:opacity-70 self-start"
        style={{ color: 'var(--color-pet-text-secondary, #8c7d6e)' }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="15 18 9 12 15 6" />
        </svg>
        목록으로
      </button>

      {/* ─── 프로필 카드 ─── */}
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: 'var(--color-pet-surface, #fff)',
          border: '1px solid var(--color-pet-border, #ede9e3)',
          boxShadow: '0 2px 16px rgba(0,0,0,0.05)',
        }}
      >
        <div className="p-5 pb-4">
          {/* 프로필 상단 */}
          <div className="flex items-center gap-4">
            {/* 아바타 */}
            <div
              className="w-[72px] h-[72px] rounded-[20px] flex items-center justify-center flex-shrink-0 overflow-hidden relative group"
              style={{
                background: 'var(--color-pet-bg, #faf9f7)',
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              }}
              title="이미지 변경"
            >
              {imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl} alt={selectedPet.name} className="w-full h-full object-cover" />
              ) : (
                <Lottie
                  animationData={isDog ? happyDogAnimation : blinkingKittyAnimation}
                  loop autoplay style={{ width: 56, height: 56 }}
                />
              )}
              {/* 업로드/처리 중 오버레이 */}
              {(currentStickerStatus === 'uploading' || currentStickerStatus === 'processing') && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center rounded-[20px]">
                  <span className="text-white text-[0.6rem] font-semibold animate-pulse">
                    {currentStickerStatus === 'uploading' ? '업로드 중...' : '생성 중...'}
                  </span>
                </div>
              )}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/15 flex items-center justify-center transition-colors rounded-[20px]" onClick={() => fileInputRef.current?.click()}>
                <svg className="opacity-0 group-hover:opacity-100 transition-opacity" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                  <circle cx="12" cy="13" r="4" />
                </svg>
              </div>

              {/* 사진 삭제 오버레이 버튼 고민 */}
              {imageUrl && (
                <button 
                  onClick={(e) => { e.stopPropagation(); setDeletingImage(true); }}
                  className="absolute top-1 left-1 w-6 h-6 bg-[#e05c4a] rounded-full flex items-center justify-center border-2 border-white cursor-pointer z-10 shadow-sm"
                  title="사진 삭제"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              )}
            </div>
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />

            {/* 이름 + 품종 */}
            <div className="flex-1 min-w-0">
              {editing ? (
                <div className="flex flex-col gap-2">
                  <input value={editForm.name || ''} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))}
                    style={{ ...inputStyle, fontSize: '1rem', fontWeight: 700 }} placeholder="이름" />
                  <input value={editForm.breed || ''} onChange={e => setEditForm(f => ({ ...f, breed: e.target.value }))}
                    style={inputStyle} placeholder="품종" />
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-2">
                    <span className="text-[1.15rem] font-bold" style={{ color: 'var(--color-pet-text, #3d2c1e)' }}>
                      {selectedPet.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-[0.78rem]" style={{ color: 'var(--color-pet-text-secondary, #8c7d6e)' }}>
                      {genderLabel} · {selectedPet.weight}kg
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* 액션 버튼 */}
          <div className="flex items-center gap-2 mt-4">
            <div className="flex-1" />
            {editing ? (
              <>
                <Button size="small" color="dark" variant="weak" onClick={() => setEditing(false)}
                  htmlStyle={{ fontSize: '0.78rem' }}>취소</Button>
                <Button size="small" color="primary" variant="fill" onClick={handleSaveEdit}
                  htmlStyle={{ fontSize: '0.78rem' }}>저장</Button>
              </>
            ) : (
              <>
                <Button size="small" color="dark" variant="weak" onClick={startEditing}
                  htmlStyle={{ fontSize: '0.78rem' }}>수정</Button>
                <Button size="small" color="danger" variant="weak" onClick={() => setDeleteTarget(selectedPet)}
                  htmlStyle={{ fontSize: '0.78rem' }}>삭제</Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ─── 기본 정보 카드 ─── */}
      <div
        className="rounded-2xl p-5"
        style={{
          background: 'var(--color-pet-surface, #fff)',
          border: '1px solid var(--color-pet-border, #ede9e3)',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
        }}
      >
        <div className="text-[0.82rem] font-semibold mb-3" style={{ color: 'var(--color-pet-text-secondary, #8c7d6e)' }}>
          기본 정보
        </div>

        {editing ? (
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <span className="text-[0.72rem] font-medium" style={{ color: 'var(--color-pet-text-muted, #b0a090)' }}>생년월일</span>
              <input type="date" value={editForm.birthdate || ''} onChange={e => setEditForm(f => ({ ...f, birthdate: e.target.value }))} style={inputStyle} />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[0.72rem] font-medium" style={{ color: 'var(--color-pet-text-muted, #b0a090)' }}>성별</span>
              <select value={editForm.gender || 'MALE'} onChange={e => setEditForm(f => ({ ...f, gender: e.target.value as 'MALE' | 'FEMALE' }))} style={inputStyle}>
                <option value="MALE">수컷</option><option value="FEMALE">암컷</option>
              </select>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[0.72rem] font-medium" style={{ color: 'var(--color-pet-text-muted, #b0a090)' }}>몸무게</span>
              <input type="text" inputMode="decimal" value={weightInputStr}
                onChange={e => {
                  let val = e.target.value.replace(/[^0-9.]/g, '');
                  const dots = val.match(/\./g);
                  if (dots && dots.length > 1) val = val.substring(0, val.lastIndexOf('.'));
                  if (/^\d{0,2}(\.\d{0,2})?$/.test(val)) {
                    setWeightInputStr(val);
                    setEditForm(f => ({ ...f, weight: parseFloat(val) || 0 }));
                  }
                }}
                style={inputStyle} placeholder="kg" />
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-4 gap-0">
            {infoItems.map(info => (
              <div key={info.label} className="flex flex-col items-center gap-1 py-2">
                <span className="text-[0.7rem] font-medium" style={{ color: 'var(--color-pet-text-muted, #b0a090)' }}>
                  {info.label}
                </span>
                <span className="text-[0.88rem] font-bold" style={{ color: 'var(--color-pet-text, #3d2c1e)' }}>
                  {info.value}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ─── 건강 정보 카드 ─── */}
      <div
        className="rounded-2xl p-5"
        style={{
          background: 'var(--color-pet-surface, #fff)',
          border: '1px solid var(--color-pet-border, #ede9e3)',
          boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
        }}
      >
        <div className="flex items-center gap-2 mb-3">
          <Image src={hospitalImg} alt="" width={36} height={36} className="object-contain" />
          <span className="text-[0.82rem] font-semibold" style={{ color: 'var(--color-pet-text-secondary, #8c7d6e)' }}>
            건강 특이사항
          </span>
        </div>

        {/* 중성화 */}
        <div
          className="flex items-center justify-between py-3 px-3.5 rounded-xl mb-2"
          style={{ background: 'var(--color-pet-bg, #faf9f7)' }}
        >
          <span className="text-[0.85rem] font-medium" style={{ color: 'var(--color-pet-text, #3d2c1e)' }}>
            중성화
          </span>
          {editing ? (
            <select value={editForm.is_neutered ? 'true' : 'false'}
              onChange={e => setEditForm(f => ({ ...f, is_neutered: e.target.value === 'true' }))}
              style={{ ...inputStyle, width: 'auto', padding: '4px 10px', fontSize: '0.8rem' }}>
              <option value="true">완료</option><option value="false">미완</option>
            </select>
          ) : (
            <Badge size="small" color={selectedPet.is_neutered ? 'green' : 'grey'} variant="fill">
              {selectedPet.is_neutered ? '완료' : '미완'}
            </Badge>
          )}
        </div>

        {/* 예방접종 */}
        {!editing && (
          <div
            className="flex items-center justify-between py-3 px-3.5 rounded-xl mb-2"
            style={{ background: 'var(--color-pet-bg, #faf9f7)' }}
          >
            <span className="text-[0.85rem] font-medium" style={{ color: 'var(--color-pet-text, #3d2c1e)' }}>
              예방접종
            </span>
            <Badge size="small" color="green" variant="fill">완료</Badge>
          </div>
        )}

        {/* 메모 / 보유 질환 */}
        {editing ? (() => {
          const tags = (editForm.memo || '').split(',').map(t => t.trim()).filter(Boolean);
          const addTag = () => {
            const val = memoTagInput.trim();
            if (!val || tags.includes(val)) return;
            const newTags = [...tags, val];
            setEditForm(f => ({ ...f, memo: newTags.join(', ') }));
            setMemoTagInput('');
          };
          const removeTag = (idx: number) => {
            const newTags = tags.filter((_, i) => i !== idx);
            setEditForm(f => ({ ...f, memo: newTags.join(', ') }));
          };
          return (
            <div className="mt-1">
              <span className="text-[0.72rem] font-medium" style={{ color: 'var(--color-pet-text-muted, #b0a090)' }}>특이사항</span>
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {tags.map((tag, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[0.78rem] font-semibold"
                      style={{ background: 'rgba(224,92,74,0.08)', color: 'var(--color-pet-red, #e05c4a)' }}>
                      {tag}
                      <button onClick={() => removeTag(idx)} className="bg-transparent border-none cursor-pointer p-0 flex items-center" style={{ color: 'var(--color-pet-red, #e05c4a)', fontSize: '14px' }}>×</button>
                    </span>
                  ))}
                </div>
              )}
              <div className="flex items-center gap-2 mt-2">
                <input type="text" value={memoTagInput}
                  onChange={e => setMemoTagInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                  style={{ ...inputStyle, flex: 1 }} placeholder="예: 집을 좋아함" />
                <button onClick={addTag}
                  className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 border-none cursor-pointer text-white text-lg font-bold"
                  style={{ background: 'var(--color-pet-red, #e05c4a)' }} title="추가">＋</button>
              </div>
            </div>
          );
        })() : selectedPet.memo ? (
          <div className="py-3 px-3.5 rounded-xl" style={{ background: 'rgba(224,92,74,0.06)' }}>
            <span className="text-[0.72rem] font-medium block mb-2" style={{ color: 'var(--color-pet-text-muted, #b0a090)' }}>
              보유 질환 / 특이사항
            </span>
            <div className="flex flex-wrap gap-1.5">
              {selectedPet.memo.split(',').map(t => t.trim()).filter(Boolean).map((tag, idx) => (
                <span key={idx} className="inline-flex items-center px-3 py-1.5 rounded-full text-[0.82rem] font-semibold"
                  style={{ background: 'rgba(224,92,74,0.1)', color: 'var(--color-pet-red, #e05c4a)' }}>
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ) : null}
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

      {/* 사진 삭제 확인 모달 */}
      {deletingImage && (
        <ConfirmModal
          title="사진을 삭제하시겠어요?"
          subtitle="실물 사진이 삭제되면 기본 애니메이션으로 대체됩니다."
          actions={[{ label: '삭제하기', danger: true, onClick: handleDeleteImage }]}
          onClose={() => setDeletingImage(false)}
        />
      )}
    </div>
  );
};

export default PetDetailView;
