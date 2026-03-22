import React, { useState, useEffect } from 'react';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { Badge } from '@/shared/components/common/Badge';
import { SupplyTimeline } from '@/features/supplies/components/SupplyTimeline';
import { SupplyList } from '@/features/supplies/components/SupplyList';
import { SupplyAddSheet } from '@/features/supplies/components/SupplyAddSheet';
import { SupplyEditSheet } from '@/features/supplies/components/SupplyEditSheet';
import { getConsumables } from '@/features/supplies/api/getConsumablesApi';
import { deleteConsumable } from '@/features/supplies/api/deleteConsumableApi';
import type { ConsumableItem } from '@/features/supplies/types/consumable';
import { toDateOnly, getWeekStart } from '@/features/supplies/utils/dateUtils';

// ─── 더미 데이터 (백엔드 미연결 시 사용) ────────────────────────
const MOCK_SUPPLIES: ConsumableItem[] = [
  {
    id: 1,
    name: '오리젠 퍼피 사료 11.4kg',
    categoryName: '사료',
    categoryId: 1,
    lastPurchaseDate: '2026-02-15',
    nextPurchaseDate: '2026-03-18', // 소진됨
    purchaseCycleDays: 31,
    purchaseUrl: '',
  },
  {
    id: 2,
    name: '져키 간식 (소고기)',
    categoryName: '간식',
    categoryId: 2,
    lastPurchaseDate: '2026-03-05',
    nextPurchaseDate: '2026-03-25', // 5일 남음
    purchaseCycleDays: 20,
    purchaseUrl: '',
  },
  {
    id: 3,
    name: '로얄캐닌 인도어 4kg',
    categoryName: '사료',
    categoryId: 1,
    lastPurchaseDate: '2026-03-10',
    nextPurchaseDate: '2026-04-15', // 정상
    purchaseCycleDays: 36,
    purchaseUrl: '',
  },
  {
    id: 4,
    name: '관절 영양제 (조인트에이드)',
    categoryName: '약/영양제',
    categoryId: 3,
    lastPurchaseDate: '2026-03-18',
    nextPurchaseDate: '2026-03-22', // 2일 남음
    purchaseCycleDays: 4,
    purchaseUrl: '',
  },
];

// ─── 메인 컴포넌트 ────────────────────────────────────────────
export default function SuppliesPage() {
  const today = toDateOnly(new Date());

  const [weekStart, setWeekStart] = useState<Date>(getWeekStart(today));
  const [supplies, setSupplies] = useState<ConsumableItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [isEditSheetOpen, setIsEditSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // API 데이터 페칭
  const loadData = async () => {
    try {
      const res = await getConsumables();
      if (res.data && res.data.length > 0) {
        setSupplies(res.data);
      } else {
        setSupplies(MOCK_SUPPLIES);
      }
    } catch (e) {
      console.warn('API 로딩 실패 - 더미 데이터를 사용합니다:', e);
      setSupplies(MOCK_SUPPLIES);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // 주 이동 핸들러
  const handlePrevWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() - 7);
    setWeekStart(d);
  };
  
  const handleNextWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + 7);
    setWeekStart(d);
  };
  
  // 수정 핸들러
  const handleEdit = (id: number) => {
    setEditingId(id);
    setIsEditSheetOpen(true);
  };

  // 삭제 핸들러
  const handleDelete = async (id: number) => {
    try {
      await deleteConsumable(id);
      setSupplies((prev) => prev.filter((s) => s.id !== id));
    } catch (e) {
      console.warn('소모품 삭제 실패:', e);
    }
  };

  return (
    <Box
      background="grey"
      direction="column"
      htmlStyle={{ minHeight: '100vh', paddingBottom: '80px' }}
    >
      <div
        style={{
          padding: '1rem 1rem 0.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Paragraph typography="t3" fontWeight="bold" color="grey800">
          <Paragraph.Text>소모품 관리</Paragraph.Text>
        </Paragraph>
        <Badge size="small" color="grey" variant="outline">
          {supplies.length}개
        </Badge>
      </div>

      <Box direction="column" gap="medium" padding="medium">
        <SupplyTimeline
          today={today}
          weekStart={weekStart}
          supplies={supplies}
          loading={loading}
          onPrevWeek={handlePrevWeek}
          onNextWeek={handleNextWeek}
          onDelete={handleDelete}
          onEdit={handleEdit}
        />
        
        <SupplyList
          today={today}
          supplies={supplies}
          loading={loading}
          onDelete={handleDelete}
          onEdit={handleEdit}
          onOpenAddSheet={() => setIsAddSheetOpen(true)}
        />
      </Box>

      <SupplyAddSheet
        isOpen={isAddSheetOpen}
        onClose={() => setIsAddSheetOpen(false)}
        onSave={loadData}
      />

      <SupplyEditSheet
        isOpen={isEditSheetOpen}
        consumableId={editingId}
        onClose={() => {
          setIsEditSheetOpen(false);
          setEditingId(null);
        }}
        onSave={loadData}
      />
    </Box>
  );
}
