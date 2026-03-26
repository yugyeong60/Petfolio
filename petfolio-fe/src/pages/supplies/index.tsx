import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { GetServerSideProps } from 'next';
import Image from 'next/image';
import accountRest from '@/shared/components/ui/category/account_rest.png';
import { AnimatePresence } from 'framer-motion';
import { Effect } from 'effect';
import { Card } from '@/shared/components/common/Card';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { getConsumableDetail } from '@/features/supplies/api/getConsumableDetailApi';
import { getConsumablesEffect } from '@/features/supplies/api/getConsumables.effect';
import { getConsumableDetailEffect } from '@/features/supplies/api/getConsumableDetail.effect';
import { deleteConsumableEffect } from '@/features/supplies/api/deleteConsumable.effect';
import type { HttpError } from '@/api/effect/errors';
import { EffectErrorBanner } from '@/shared/components/common/EffectErrorBanner';
import { useEffectMutation } from '@/shared/hooks/useEffectMutation';
import type { ConsumableItem, ConsumableDetailData } from '@/features/supplies/types/consumable';
import { SupplyWizard } from '@/features/supplies/components/SupplyWizard';
import { usePets } from '@/features/pet';

import { dday } from '@/features/supplies/utils/supplyUtils';
import { DeleteConfirmModal } from '@/features/supplies/components/DeleteConfirmModal';
import ConfirmModal from '@/shared/components/common/ConfirmModal';
import { SuppliesSkeleton } from '@/features/supplies/components/SuppliesSkeleton';
import { SoonToReplaceBanner } from '@/features/supplies/components/SoonToReplaceBanner';
import { SuppliesListItem } from '@/features/supplies/components/SuppliesListItem';

// ─── 메인 페이지 ───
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
  const { pets: globalPets } = usePets();
  const [loading, setLoading] = useState(!initialItems);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [detailCache, setDetailCache] = useState<Record<number, ConsumableDetailData>>({});
  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState<ConsumableDetailData | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ConsumableItem | null>(null);
  const [showNoPetModal, setShowNoPetModal] = useState(false);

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
      setItems((exit.value as any).data ?? []);
    } else if (exit.cause._tag === 'Fail') {
      setEffectError(exit.cause.error as HttpError);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (initialItems) return;
    load();
  }, [load]);

  // ─── Effect 기반 상세 조회 ───
  const toggleExpand = async (id: number) => {
    if (expanded === id) { setExpanded(null); return; }
    setExpanded(id);
    if (!detailCache[id]) {
      const exit = await Effect.runPromiseExit(getConsumableDetailEffect(id));
      if (exit._tag === 'Success') {
        setDetailCache(prev => ({ ...prev, [id]: (exit.value as any).data }));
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
    const result = await deleteEffect(deleteTarget.id);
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
    return <SuppliesSkeleton />;
  }

  return (
    <div className="min-h-screen pb-24" style={{ background: 'var(--color-pet-bg)' }}>

      {/* ─── Effect 에러 배너 (타입별 자동 UI) ─── */}
      <div className="px-5 pt-2">
        <EffectErrorBanner
          error={effectError}
          onRetry={load}
          onDismiss={() => setEffectError(null)}
        />
      </div>

      {/* 곧 교체 예정 배너 */}
      <SoonToReplaceBanner soonItems={soonItems} totalItemsCount={items.length} />

      {/* 내 소모품 리스트 */}
      <div className="px-5">
        <div className="flex items-center justify-between mb-3">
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
            {[...items].sort((a, b) => dday(a.nextPurchaseDate) - dday(b.nextPurchaseDate)).map(item => (
              <SuppliesListItem
                key={item.id}
                item={item}
                isOpen={expanded === item.id}
                detail={detailCache[item.id]}
                onToggle={toggleExpand}
                onEdit={handleEdit}
                onDelete={setDeleteTarget}
              />
            ))}
          </div>
        )}
      </div>

      {/* FAB */}
      <button
        onClick={() => {
          if (!globalPets || globalPets.length === 0) {
            setShowNoPetModal(true);
            return;
          }
          setEditData(null); 
          setShowForm(true); 
        }}
        className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 px-6 py-3 rounded-full bg-[#3182f6] text-white font-bold text-[15px] border-none cursor-pointer shadow-lg hover:bg-[#1b6de8] transition-colors"
        style={{ boxShadow: '0 4px 20px rgba(49,130,246,0.35)' }}>
        + 등록하기
      </button>

      {/* 삭제 확인 */}
      <AnimatePresence>
        {deleteTarget && (
          <DeleteConfirmModal
            name={deleteTarget.name}
            onCancel={() => setDeleteTarget(null)}
            onConfirm={handleDelete}
          />
        )}
      </AnimatePresence>

      {/* 반려 동물 미등록 모달 */}
      <AnimatePresence>
        {showNoPetModal && (
          <ConfirmModal
            title="반려 동물을 등록해주세요"
            subtitle="소모품을 등록하기 전 먼저 우리 반려동물을 등록해야 합니다!"
            actions={[{ label: '확인', onClick: () => setShowNoPetModal(false) }]}
            onClose={() => setShowNoPetModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
