import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { GetServerSideProps } from 'next';
import Image from 'next/image';
import accountRest from '@/shared/components/ui/category/account_rest.png';
import { motion, AnimatePresence } from 'framer-motion';
import { Effect } from 'effect';
import { Card } from '@/shared/components/common/Card';
import { Button } from '@/shared/components/common/Button';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { getConsumableDetail } from '@/features/supplies/api/getConsumableDetailApi';
import { getConsumablesEffect } from '@/features/supplies/api/getConsumables.effect';
import { getConsumableDetailEffect } from '@/features/supplies/api/getConsumableDetail.effect';
import { deleteConsumableEffect } from '@/features/supplies/api/deleteConsumable.effect';
import type { HttpError } from '@/api/effect/errors';
import { EffectErrorBanner } from '@/shared/components/common/EffectErrorBanner';
import { useEffectMutation } from '@/shared/hooks/useEffectMutation';
import type { ConsumableItem, ConsumableDetailData } from '@/features/supplies/types/consumable';
import { CATEGORY_META } from '@/shared/constants/categories';
import { SupplyWizard } from '@/features/supplies/components/SupplyWizard';
import { Badge } from '@/shared/components/common/Badge';
import { Box } from '@/shared/components/common/Box';
import { colors, adaptive } from '@/shared/styles/colors';
import { Package, PawPrint } from '@/shared/components/ui/icon';
import { usePets } from '@/features/pet';
import { Skeleton } from '@/shared/components/skeleton/Skeleton';

/* ══════════════ 유틸 ══════════════ */
const strip = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const parse = (s: string) => { const p = s.split('-').map(Number); return new Date(p[0], p[1]-1, p[2]); };
const dday = (target: string) => Math.ceil((parse(target).getTime() - strip(new Date()).getTime()) / 86400000);

const CATS = CATEGORY_META;
const catById = (id: number) => CATS.find(c => c.id === id) ?? CATS[CATS.length - 1];

/* ══════════════ 삭제 확인 ══════════════ */
const DeleteConfirm = ({ name, onCancel, onConfirm }: {
  name: string; onCancel: () => void; onConfirm: () => void;
}) => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6">
    <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }}
      className="w-full max-w-[340px]">
      <Card elevation="high" radius="large" padding="large">
        <Paragraph typography="t4" fontWeight="bold" textAlign="center" style={{ marginBottom: 8 }}>
          <Paragraph.Text>정말 삭제할까요?</Paragraph.Text>
        </Paragraph>
        <Paragraph typography="t6" color="var(--color-pet-text-secondary)" textAlign="center" style={{ marginBottom: 20 }}>
          <Paragraph.Text>{name}</Paragraph.Text>
        </Paragraph>
        <div className="flex gap-2">
          <Button display="block" size="medium" color="light" onClick={onCancel}>취소</Button>
          <Button display="block" size="medium" color="danger" onClick={onConfirm}>삭제</Button>
        </div>
      </Card>
    </motion.div>
  </motion.div>
);

/* ══════════════ 메인 페이지 ══════════════ */
interface SuppliesPageProps {
  initialItems: ConsumableItem[] | null;
}

export const getServerSideProps: GetServerSideProps<SuppliesPageProps> = async () => {
  const base = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
  let initialItems: ConsumableItem[] | null = null;
  try {
    const cRes = await fetch(`${base}/api/v1/consumables`);
    const cJson = await cRes.json();
    initialItems = cJson.data ?? null;
  } catch (e) {
    console.error('[SSR] 소모품 데이터 로딩 실패:', e);
  }
  return { props: { initialItems } };
};

export default function SuppliesPage({ initialItems }: SuppliesPageProps) {
  const [items, setItems] = useState<ConsumableItem[]>(initialItems || []);
  const { pets: globalPets, stickerImages, mainPetId } = usePets();
  const [loading, setLoading] = useState(!initialItems);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [detailCache, setDetailCache] = useState<Record<number, ConsumableDetailData>>({});

  // 🏠 설정된 대표 반려동물의 스티커만 추출 (없으면 전체 또는 첫 번째 펫)
  const allStickers = useMemo(() => {
    if (mainPetId && stickerImages[mainPetId]) {
      return stickerImages[mainPetId].map(s => s.imageUrl);
    }
    // 대표 반려동물이 없으면 첫 번째 반려동물의 스티커 또는 전체 스티커
    if (globalPets.length > 0 && stickerImages[globalPets[0].id]) {
        return stickerImages[globalPets[0].id].map(s => s.imageUrl);
    }
    return Object.values(stickerImages).flat().map(s => s.imageUrl);
  }, [stickerImages, mainPetId, globalPets]);

  // 상세 정보 자동 프리페치 (스티커 동기화 해결)
  useEffect(() => {
    if (items.length > 0) {
      items.forEach(async (it) => {
        if (!detailCache[it.id]) {
          try {
            const res = await getConsumableDetail(it.id);
            if (res.data) {
              setDetailCache(prev => ({ ...prev, [it.id]: res.data }));
            }
          } catch (e) {
            console.error(`Failed to pre-fetch detail for item ${it.id}`, e);
          }
        }
      });
    }
  }, [items, detailCache]);
  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState<ConsumableDetailData | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ConsumableItem | null>(null);

  // ─── Effect 에러 상태 (UI에 표시) ───
  const [effectError, setEffectError] = useState<HttpError | null>(null);

  // ─── Effect 기반 삭제 mutation ───
  const { mutate: deleteEffect, error: deleteError } = useEffectMutation(
    (id: number) => deleteConsumableEffect(id)
  );

  // ─── Effect 기반 데이터 로드 ───
  const load = useCallback(async () => {
    setLoading(true);
    setEffectError(null);
    const exit = await Effect.runPromiseExit(getConsumablesEffect());
    
    if (exit._tag === 'Success') {
      const data = (exit.value as { data: ConsumableItem[] }).data;
      setItems(data ?? []);
    } else if (exit.cause._tag === 'Fail') {
      setEffectError(exit.cause.error as HttpError);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (initialItems) return;
    const timer = setTimeout(() => {
      load();
    }, 0);
    return () => clearTimeout(timer);
  }, [load, initialItems]);

  // ─── Effect 기반 상세 조회 ───
  const toggleExpand = async (id: number) => {
    if (expanded === id) { setExpanded(null); return; }
    setExpanded(id);
    if (!detailCache[id]) {
      const exit = await Effect.runPromiseExit(getConsumableDetailEffect(id));
      if (exit._tag === 'Success') {
        const data = (exit.value as { data: ConsumableDetailData }).data;
        setDetailCache(prev => ({ ...prev, [id]: data }));
      } else if (exit.cause._tag === 'Fail') {
        setEffectError(exit.cause.error as HttpError);
      }
    }
  };

  const handleEdit = async (item: ConsumableItem) => {
    try {
      const res = await getConsumableDetail(item.id);
      setEditData(res.data);
      setShowForm(true);
    } catch { setEditData(null); setShowForm(true); }
  };

  // ─── Effect 기반 삭제 ───
  const handleDelete = async () => {
    if (!deleteTarget) return;
    await deleteEffect(deleteTarget.id);
    if (deleteError) {
      setEffectError(deleteError);
    }
    setDeleteTarget(null);
    load();
  };

  const soonItems = useMemo(() => {
    return items.filter(i => dday(i.nextPurchaseDate) <= 7).sort((a,b) => dday(a.nextPurchaseDate)-dday(b.nextPurchaseDate));
  }, [items]);

  if (showForm) {
    return <SupplyWizard
      mode={editData ? 'edit' : 'create'}
      initial={editData ?? undefined}
      pets={globalPets}
      onClose={() => { setShowForm(false); setEditData(null); }}
      onSave={() => { setShowForm(false); setEditData(null); load(); }}
    />;
  }

  if (loading && items.length === 0) {
    return (
      <div className="max-w-[500px] mx-auto min-h-screen pb-24" style={{ background: 'transparent' }}>
        <div className="pt-2" />

        {/* ─── 배너 스켈레톤 (실제 Card elevation=high 구조와 동일) ─── */}
        <div className="mb-6">
          <Card
            elevation="high"
            radius="large"
            padding="medium"
            htmlStyle={{
              background: `linear-gradient(135deg, ${colors.blue100} 0%, ${colors.white} 100%)`,
              border: `1px solid ${colors.blue100}`,
            }}
          >
            <Skeleton width={120} height={22} style={{ marginBottom: 6 }} />
            <Skeleton width={180} height={20} style={{ marginBottom: 16 }} />
            <div style={{ display: 'flex', gap: 6, marginBottom: 16 }}>
              <Skeleton width={100} height={22} borderRadius={12} />
              <Skeleton width={80} height={22} borderRadius={12} />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {Array.from({ length: 2 }).map((_, i) => (
                <Card key={i} elevation="low" radius="medium" padding="small">
                  <div className="flex items-center gap-2">
                    <Skeleton width={28} height={28} borderRadius={8} />
                    <div style={{ flex: 1 }}>
                      <Skeleton width="70%" height={13} style={{ marginBottom: 4 }} />
                      <Skeleton width="50%" height={11} />
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </Card>
        </div>

        {/* ─── 리스트 스켈레톤 (실제 supply list item 구조와 동일) ─── */}
        <div>
          <Skeleton width={80} height={18} style={{ marginBottom: 12 }} />
          <div className="flex flex-col gap-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} elevation="low" radius="large" padding="medium">
                <div className="flex items-center gap-3">
                  {/* 카테고리 아이콘 (실제: 40×40 rounded-xl) */}
                  <div className="w-[40px] h-[40px] rounded-xl flex items-center justify-center overflow-hidden p-1"
                    style={{ background: '#f3f4f6' }}>
                    <Skeleton width={28} height={28} borderRadius={6} />
                  </div>
                  <div className="flex-1 min-w-0">
                    {/* 이름 + D-day (실제와 동일 레이아웃) */}
                    <div className="flex items-center justify-between mb-1">
                      <Skeleton width="45%" height={15} />
                      <div className="flex items-center gap-2 shrink-0 ml-2">
                        <Skeleton width={40} height={13} />
                        <Skeleton width={10} height={10} />
                      </div>
                    </div>
                    {/* 프로그레스 바 (실제와 동일) */}
                    <div className="flex items-center gap-2 mt-0.5">
                      <div style={{ flex: 1, height: '5px', borderRadius: '3px', background: '#f0fdf4', overflow: 'hidden' }}>
                        <div style={{ width: `${30 + i * 15}%`, height: '100%', borderRadius: '3px', background: '#66BB6A' }} />
                      </div>
                      <Skeleton width={40} height={10} />
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[500px] mx-auto min-h-screen pb-24" style={{ background: 'transparent' }}>

      {/* ─── Effect 에러 배너 (타입별 자동 UI) ─── */}
      <div className="pt-2">
        <EffectErrorBanner
          error={effectError}
          onRetry={load}
          onDismiss={() => setEffectError(null)}
        />
      </div>


      {/* 곧 교체 예정 배너 (신규 디자인) */}
      {soonItems.length > 0 && (
        <div className="mb-6 relative">
          <Card
            elevation="high"
            radius="large"
            padding="medium"
            htmlStyle={{
              border: '1px solid rgba(255, 255, 255, 0.6)',
              position: 'relative',
              boxShadow: '0 8px 32px rgba(46, 125, 50, 0.08)',
              background: 'rgba(255, 255, 255, 0.6)',
            }}
          >
            {/* Background Layer (Clipped to Card) */}
            <div className="absolute inset-0 z-0 rounded-[1em] overflow-hidden pointer-events-none">
              <div className="absolute inset-0 bg-gradient-to-br from-[#E8F5E9] via-[#F1F8E9] to-[#E0F2F1] opacity-90" />
              
              {/* Decorative Floating Blobs - Clipped */}
              <motion.div
                animate={{ x: [0, 20, 0], y: [0, -20, 0] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-10 -right-10 w-40 h-40 bg-[#c8e6c9] rounded-full mix-blend-multiply opacity-30 blur-3xl"
              />
              <motion.div
                animate={{ x: [0, -30, 0], y: [0, 20, 0] }}
                transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -bottom-10 -left-10 w-48 h-48 bg-[#b2dfdb] rounded-full mix-blend-multiply opacity-20 blur-3xl"
              />
            </div>

            {/* Content Overlay */}
            <div className="relative z-10">
              <Box direction="row" alignItems="center" gap="xsmall" htmlStyle={{ marginBottom: '0.4rem' }}>
                <Paragraph typography="t1" fontWeight="bold" style={{ letterSpacing: '-0.5px' }} className="font-extrabold">
                  <span style={{ color: colors.blue600}}>{soonItems.length}개</span> 소모품,
                </Paragraph>
              </Box>
              <Paragraph typography="t3" fontWeight="bold" color={adaptive.grey800} style={{ marginBottom: '1.2rem', letterSpacing: '-0.3px' }}>
                곧 교체 예정이에요 <PawPrint size="small" color={colors.blue500} style={{ display: 'inline-block', verticalAlign: 'middle', marginLeft: '4px' }} />
              </Paragraph>

              <Box direction="row" gap="xsmall" htmlStyle={{ marginBottom: '1.5rem' }}>
                <Badge color="blue" variant="fill" size="small" className="shadow-sm bg-white/70 border border-white/50">
                  <span className="text-gray-700">이번 달 교체</span> <span className="font-bold text-blue-600 ml-1">{soonItems.length}개</span>
                </Badge>
                <Badge color="grey" variant="fill" size="small" className="shadow-sm bg-white/70 border border-white/50">
                  <span className="text-gray-700">총 등록</span> <span className="font-bold text-gray-700 ml-1">{items.length}개</span>
                </Badge>
              </Box>

              {/* Urgent items as a clean vertical list */}
              <div className="flex flex-col gap-2.5">
                {soonItems.slice(0, 2).map((s) => {
                  const d = dday(s.nextPurchaseDate);
                  const urgencyColor = d <= 1 ? colors.red500 : d <= 3 ? '#f59e0b' : colors.blue500;
                  
                  const petId = detailCache[s.id]?.pets[0]?.petId;
                  const associatedPet = globalPets.find(p => p.id === petId);
                  const isCat = associatedPet?.species === 'CAT';
                  const cat = catById(s.categoryId);
                  const sticker = petId ? stickerImages[petId]?.find(st => st.categoryId === s.categoryId) : null;
                  const miniIcon = sticker?.imageUrl || (isCat ? cat.catImage : cat.dogImage);
                  
                  return (
                    <div
                      key={s.id}
                      className="flex items-center gap-3 cursor-pointer group"
                      style={{ transition: 'transform 0.2s' }}
                      onClick={() => {
                        const el = document.getElementById(`supply-${s.id}`);
                        if (el) {
                          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          setExpanded(s.id);
                        }
                      }}
                    >
                      {/* Pet avatar */}
                      {miniIcon ? (
                        <div className="w-9 h-9 rounded-full overflow-hidden shrink-0 border-2 border-white shadow-md bg-white relative">
                          <Image src={miniIcon} alt="pet icon" fill sizes="36px" className="object-cover" unoptimized={!!sticker} />
                        </div>
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-white/60 flex items-center justify-center shrink-0">
                          <Package size="small" color={urgencyColor} />
                        </div>
                      )}

                      {/* Item name */}
                      <span className="flex-1 text-[0.9rem] font-extrabold text-gray-800 truncate">
                        {s.name}
                      </span>

                      {/* D-day badge */}
                      <span
                        className="shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-black"
                        style={{
                          background: d <= 1 ? colors.red500 : d <= 3 ? '#f59e0b' : 'rgba(255,255,255,0.75)',
                          color: d <= 3 ? '#fff' : '#555',
                          boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
                        }}
                      >
                        {d <= 0 ? 'D-Day' : `D-${d}`}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Sticker Layer (On top of everything for 100% clarity) */}
            <div className="absolute inset-x-0 -top-10 -bottom-10 z-[20] overflow-hidden pointer-events-none">
              {/* Floating Pet Stickers */}
              {allStickers.slice(0, 3).map((url, idx) => (
                <motion.div
                  key={idx}
                  animate={{ 
                    y: [0, -25, 0], 
                    rotate: [-10, 10, -10] 
                  }}
                  transition={{ 
                    duration: 8 + idx * 3, 
                    repeat: Infinity, 
                    ease: 'easeInOut',
                    delay: idx * 2.5
                  }}
                  className={`absolute opacity-100 drop-shadow-[0_8px_16px_rgba(0,0,0,0.2)] ${
                    idx === 0 ? 'top-10 -right-2 w-24 h-24' :
                    idx === 1 ? 'bottom-16 right-20 w-18 h-18' :
                    'top-20 left-[50%] w-16 h-16'
                  }`}
                >
                  <Image src={url} alt="배경 스티커" fill sizes="100px" priority className="object-contain" unoptimized />
                </motion.div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* 내 소모품 리스트 */}
      <div>
        <div className="flex items-center justify-between mb-3 px-1">
          <span className="text-[15px] font-bold text-[var(--color-pet-text-dark)]">내 소모품</span>
          <span className="text-[13px] text-[var(--color-pet-text-secondary)]">총 {items.length}개</span>
        </div>

        {loading ? (
          <div className="text-center py-12 text-[var(--color-pet-text-secondary)]">불러오는 중...</div>
        ) : items.length === 0 ? (
          <Card elevation="low" radius="large" padding="large">
            <div className="text-center py-6">
              <Image src={accountRest} alt="소모품 없음" width={100} height={100} style={{ objectFit: 'contain', margin: '0 auto 0.75rem' }} />
              <Paragraph typography="t5" color="var(--color-pet-text-secondary)" textAlign="center">
                <Paragraph.Text>등록된 소모품이 없어요</Paragraph.Text>
              </Paragraph>
            </div>
          </Card>
        ) : (
          <div className="flex flex-col gap-2.5">
            {[...items].sort((a, b) => dday(a.nextPurchaseDate) - dday(b.nextPurchaseDate)).map(item => {
              const cat = catById(item.categoryId);
              const d = dday(item.nextPurchaseDate);
              const isOpen = expanded === item.id;
              const detail = detailCache[item.id];
              return (
                <div id={`supply-${item.id}`} key={item.id}>
                  <Card elevation="low" radius="large" padding="medium"
                    onClick={() => toggleExpand(item.id)}
                    htmlStyle={{ cursor: 'pointer' }}>
                    <div className="flex items-center gap-3">
                    <div className="w-[60px] h-[60px] rounded-xl flex items-center justify-center overflow-hidden p-1"
                      style={{ background: cat.bg }}>
                      {(() => {
                        const petId = detailCache[item.id]?.pets[0]?.petId;
                        const pet = globalPets.find(p => p.id === petId);
                        const isCat = pet?.species === 'CAT';
                        const sticker = petId ? stickerImages[petId]?.find(s => s.categoryId === item.categoryId) : null;
                        const src = sticker?.imageUrl || (isCat ? cat.catImage : cat.dogImage);
                        return (
                          <Image 
                            src={src} 
                            alt={item.name} 
                            width={48} 
                            height={48} 
                            className="object-contain"
                            unoptimized={!!sticker}
                          />
                        );
                      })()}

                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <div className="text-[15px] font-bold text-[var(--color-pet-text-dark)] truncate">{item.name}</div>
                        <div className="flex items-center gap-2 shrink-0 ml-2">
                          <span className="text-[13px] font-bold"
                            style={{ color: d <= 0 ? '#dc2626' : d <= 3 ? '#f59e0b' : d <= 7 ? '#3182f6' : 'var(--color-pet-text-secondary)' }}>
                            {d <= 0 ? '교체 필요' : `D-${d}`}
                          </span>
                          <span className="text-[14px] text-[var(--color-pet-text-dim)] transition-transform duration-200"
                            style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}>▼</span>
                        </div>
                      </div>
                      {/* 주기 프로그레스 바 */}
                      {(() => {
                        const elapsed = Math.max(0, Math.ceil((strip(new Date()).getTime() - parse(item.lastPurchaseDate).getTime()) / 86400000));
                        const pct = item.purchaseCycleDays > 0 ? Math.min(100, Math.round((elapsed / item.purchaseCycleDays) * 100)) : 100;
                        const barColor = d <= 0 ? '#dc2626' : d <= 3 ? '#f59e0b' : d <= 7 ? '#3182f6' : '#66BB6A';
                        const bgColor = d <= 0 ? '#fef2f2' : d <= 3 ? '#fffbeb' : d <= 7 ? '#eff6ff' : '#f0fdf4';
                        return (
                          <div className="flex items-center gap-2 mt-0.5">
                            <div style={{ flex: 1, height: '5px', borderRadius: '3px', background: bgColor, overflow: 'hidden' }}>
                              <div style={{ width: `${pct}%`, height: '100%', borderRadius: '3px', background: barColor, transition: 'width 0.3s ease' }} />
                            </div>
                            <span className="text-[10px] font-semibold shrink-0" style={{ color: 'var(--color-pet-text-secondary)' }}>
                              {item.purchaseCycleDays}일 주기
                            </span>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}
                        className="overflow-hidden"
                        onClick={e => e.stopPropagation()}>
                        <div className="mt-3 pt-3 border-t border-[var(--color-pet-border)]">
                          <div className="flex gap-1.5 flex-wrap mb-3">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
                              style={{ background: cat.bg, color: cat.color }}>
                              {(() => {
                                const petId = detail?.pets[0]?.petId;
                                const pet = globalPets.find(p => p.id === petId);
                                const isCat = pet?.species === 'CAT';
                                const sticker = petId ? stickerImages[petId]?.find(s => s.categoryId === item.categoryId) : null;
                                const src = sticker?.imageUrl || (isCat ? cat.catImage : cat.dogImage);
                                return (
                                  <Image 
                                    src={src} 
                                    alt={cat.name} 
                                    width={14} 
                                    height={14} 
                                    className="object-contain inline"
                                    unoptimized={!!sticker}
                                  />
                                );
                              })()}
                              {cat.name}
                            </span>
                            {detail?.pets?.map(p => (
                              <span key={p.petId} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#f0f4ff] text-[#3182f6]">🐾 {p.petName}</span>
                            ))}
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[12px] mb-3">
                            <div className="text-[var(--color-pet-text-secondary)]">마지막 구매</div>
                            <div className="text-right font-semibold text-[var(--color-pet-text-dark)]">{item.lastPurchaseDate}</div>
                            <div className="text-[var(--color-pet-text-secondary)]">다음 교체일</div>
                            <div className="text-right font-semibold text-[var(--color-pet-text-dark)]">{item.nextPurchaseDate}</div>
                          </div>
                          {item.purchaseUrl && (
                            <a href={item.purchaseUrl} target="_blank" rel="noreferrer"
                              className="text-[12px] text-[#3182f6] underline mb-3 block">🔗 구매 링크</a>
                          )}
                          <div className="flex gap-2 mt-1">
                            <Button display="block" size="small" color="light" onClick={() => handleEdit(item)}>수정</Button>
                            <Button display="block" size="small" color="danger" onClick={() => setDeleteTarget(item)}>삭제</Button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                  </Card>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => { setEditData(null); setShowForm(true); }}
        className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 px-6 py-3 rounded-full bg-[#3182f6] text-white font-bold text-[15px] border-none cursor-pointer shadow-lg hover:bg-[#1b6de8] transition-colors"
        style={{ boxShadow: '0 4px 20px rgba(49,130,246,0.35)' }}>
        + 등록하기
      </button>

      {/* 삭제 확인 */}
      <AnimatePresence>
        {deleteTarget && (
          <DeleteConfirm
            name={deleteTarget.name}
            onCancel={() => setDeleteTarget(null)}
            onConfirm={handleDelete}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
