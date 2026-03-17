import React, { useState, useMemo } from 'react';
import { Calendar } from '@/features/calendar';
import { Transaction, TransactionFormRouter as TransactionForm, TransactionEditForm } from '@/features/transaction';
import { TransactionHistoryList, MiniDatePicker } from '@/features/transactionhistory';
import type { Transaction as HistoryTransaction } from '@/features/transactionhistory';
import type { CalendarEvent, DaySummary } from '@/features/calendar';
import type { TransactionItem } from '@/features/transaction';


// ==============================
// 데이터 (나중에 API로 대체)
// ==============================

const SAMPLE_TRANSACTIONS: Record<string, TransactionItem[]> = {
  '2026-03-03': [
    { id: '1', store: '펫마트', amount: 32000, category: '사료', time: '10:30', isPet: true, pets: ['초코'], recordedBy: '엄마', categoryColor: '#8B7355' },
  ],
  '2026-03-05': [
    { id: '2', store: '동물병원', amount: 55000, category: '병원', time: '14:00', isPet: true, pets: ['초코', '나비'], recordedBy: '아빠', categoryColor: '#c0564e' },
    { id: '3', store: '약국', amount: 8500, category: '병원', time: '15:20', isPet: false, pets: [], recordedBy: '아빠', categoryColor: '#c0564e' },
  ],
  '2026-03-10': [
    { id: '4', store: '쿠팡', amount: 12500, category: '간식', time: '11:00', isPet: true, pets: ['나비'], recordedBy: '엄마', categoryColor: '#6B8E6B' },
    { id: '5', store: '펫살롱', amount: 45000, category: '미용', time: '16:00', isPet: true, pets: ['초코'], recordedBy: '엄마', categoryColor: '#B8860B' },
  ],
  '2026-03-17': [
    { id: '6', store: '다이소', amount: 9800, category: '장난감', time: '13:00', isPet: false, pets: [], recordedBy: '아빠', categoryColor: '#5B7DB1' },
  ],
  '2026-03-22': [
    { id: '10', store: '로얄캐닌', amount: 65000, category: '사료', time: '09:00', isPet: true, pets: ['초코'], recordedBy: '엄마', categoryColor: '#8B7355' },
    { id: '11', store: '쿠팡', amount: 18000, category: '간식', time: '10:00', isPet: true, pets: ['초코', '나비'], recordedBy: '엄마', categoryColor: '#6B8E6B' },
    { id: '12', store: '동물병원', amount: 120000, category: '병원', time: '11:00', isPet: true, pets: ['나비'], recordedBy: '아빠', categoryColor: '#c0564e' },
    { id: '13', store: '펫살롱', amount: 55000, category: '미용', time: '13:00', isPet: true, pets: ['초코'], recordedBy: '엄마', categoryColor: '#B8860B' },
    { id: '14', store: '다이소', amount: 9800, category: '장난감', time: '14:30', isPet: false, pets: [], recordedBy: '아빠', categoryColor: '#5B7DB1' },
    { id: '15', store: '펫프렌즈', amount: 32000, category: '용품', time: '15:00', isPet: true, pets: ['초코', '나비'], recordedBy: '엄마', categoryColor: '#7B68A0' },
    { id: '16', store: '멍멍시터', amount: 80000, category: '펫시터', time: '16:00', isPet: true, pets: ['초코'], recordedBy: '아빠', categoryColor: '#D4845A' },
    { id: '17', store: '기타매장', amount: 15000, category: '기타', time: '18:00', isPet: false, pets: [], recordedBy: '엄마', categoryColor: '#888888' },
  ],
};

/** 카테고리별 색상 — globals.css의 CSS 변수를 var()로 직접 참조 */
const CATEGORY_COLORS: Record<string, string> = {
  '사료': 'var(--color-cat-food)',
  '병원': 'var(--color-cat-hospital)',
  '간식': 'var(--color-cat-snack)',
  '미용': 'var(--color-cat-grooming)',
  '장난감': 'var(--color-cat-toy)',
  '용품': 'var(--color-cat-supply)',
  '펫시터': 'var(--color-cat-sitter)',
  '기타': 'var(--color-cat-etc)',
  '음식': 'var(--color-cat-food)',
  '식사': 'var(--color-cat-food)',
};

/** 카테고리별 스티커 맵 (나중에 사용자 설정으로 대체) */
const CATEGORY_STICKERS: Record<string, string> = {
  // 예: '사료': '/stickers/food.png',
};

/** 카테고리 목록 (전역) */
const CATEGORY_LIST = ['사료', '간식', '병원', '미용', '장난감', '용품', '펫시터', '기타'];

/** 펫 목록 (전역 — 나중에 API로 대체) */
const PET_LIST = ['초코', '나비'];



// ==============================
// 펫 토글 버튼 컴포넌트
// ==============================
type PetFilter = 'all' | 'pet' | 'noPet';

const PetToggle: React.FC<{ value: PetFilter; onChange: (v: PetFilter) => void }> = ({ value, onChange }) => {
  const options: { label: string; key: PetFilter }[] = [
    { label: '전체', key: 'all' },
    { label: '🐾', key: 'pet' },
    { label: '일반', key: 'noPet' },
  ];
  return (
    <div
      className="flex rounded-lg overflow-hidden text-xs"
      style={{ border: '1px solid var(--color-pet-border)' }}
    >
      {options.map((opt) => (
        <button
          key={opt.key}
          type="button"
          onClick={() => onChange(opt.key)}
          className="px-2.5 py-1 transition-all duration-200"
          style={{
            background: value === opt.key ? 'var(--color-pet-brown)' : 'white',
            color: value === opt.key ? 'white' : 'var(--color-pet-text-muted)',
            fontWeight: value === opt.key ? 600 : 400,
          }}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
};

// ==============================
// 뷰 상태: 캘린더 → 상세 → 수정
// ==============================
type ViewMode = 'calendar' | 'detail' | 'edit' | 'add';

// ==============================
// 컴포넌트
// ==============================

export default function LedgerPage() {
  const [selectedDate, setSelectedDate] = useState<string | undefined>();
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [editingTx, setEditingTx] = useState<TransactionItem | null>(null);

  // 거래 내역 클릭 모달
  const [historyModalTx, setHistoryModalTx] = useState<TransactionItem | null>(null);

  // 필터 state
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [petFilter, setPetFilter] = useState<PetFilter>('all');

  const categoryColors = CATEGORY_COLORS;

  // 캘린더 이벤트
  const sampleEvents: CalendarEvent[] = useMemo(() => {
    const events: CalendarEvent[] = [];
    Object.entries(SAMPLE_TRANSACTIONS).forEach(([date, txs]) => {
      const categoryAmounts: Record<string, number> = {};
      txs.forEach((tx) => {
        categoryAmounts[tx.category] = (categoryAmounts[tx.category] || 0) + tx.amount;
      });
      const topCategory = Object.entries(categoryAmounts).sort((a, b) => b[1] - a[1])[0];
      if (topCategory) {
        events.push({
          date,
          color: categoryColors[topCategory[0]] || 'var(--color-pet-brown)',
          label: topCategory[0],
        });
      }
    });
    return events;
  }, [categoryColors]);

  // 날짜별 소비 요약
  const daySummaries: Record<string, DaySummary> = useMemo(() => {
    const summaries: Record<string, DaySummary> = {};
    Object.entries(SAMPLE_TRANSACTIONS).forEach(([date, txs]) => {
      const totalAmount = txs.reduce((sum, tx) => sum + tx.amount, 0);
      const categoryAmounts: Record<string, number> = {};
      txs.forEach((tx) => {
        categoryAmounts[tx.category] = (categoryAmounts[tx.category] || 0) + tx.amount;
      });
      const topCategory = Object.entries(categoryAmounts).sort((a, b) => b[1] - a[1])[0]?.[0];
      const stickerSrc = topCategory ? CATEGORY_STICKERS[topCategory] : undefined;
      summaries[date] = { totalAmount, stickerSrc };
    });
    return summaries;
  }, []);

  // TransactionHistoryList용 flat 데이터 변환 + 필터 적용
  const filteredTransactions: HistoryTransaction[] = useMemo(() => {
    const result: HistoryTransaction[] = [];

    Object.entries(SAMPLE_TRANSACTIONS).forEach(([date, txs]) => {
      // 날짜 범위 필터
      if (startDate && date < startDate) return;
      if (endDate && date > endDate) return;

      txs.forEach((tx) => {
        // 펫 필터
        if (petFilter === 'pet' && !tx.isPet) return;
        if (petFilter === 'noPet' && tx.isPet) return;

        result.push({
          id: tx.id,
          date,
          store: tx.store,
          amount: tx.amount,
          category: tx.category,
          time: tx.time,
          isPet: tx.isPet,
          pets: tx.pets,
        });
      });
    });
    // 날짜 내림차순 정렬
    return result.sort((a, b) => b.date.localeCompare(a.date));
  }, [startDate, endDate, petFilter]);

  // 필터 UI (헤더 우측)
  const historyFilters = (
    <>
      <div className="flex items-center gap-1 text-xs">
        <MiniDatePicker
          value={startDate}
          onChange={setStartDate}
          placeholder="시작일"
        />
        <span
          className="text-[0.625rem]"
          style={{ color: 'var(--color-pet-text-subtle)' }}
        >
          ~
        </span>
        <MiniDatePicker
          value={endDate}
          onChange={setEndDate}
          placeholder="종료일"
        />
      </div>
      <PetToggle value={petFilter} onChange={setPetFilter} />
    </>
  );

  return (
    <div className="p-4">
      <div className="grid grid-cols-2 gap-6 h-[calc(100vh-8rem)] items-start">
        {/* ====== 좌측: 캘린더 / 상세 / 수정 / 추가 ====== */}
        <div className="max-h-full overflow-y-auto rounded-xl">
          {/* 거래 내역에서 클릭한 수정 폼 */}
          {historyModalTx ? (
            <TransactionEditForm
              transaction={historyModalTx}
              categoryOptions={CATEGORY_LIST}
              petList={PET_LIST}
              onSave={(updated) => {
                console.log('거래 내역 수정 저장:', updated);
                setHistoryModalTx(null);
              }}
              onCancel={() => setHistoryModalTx(null)}
            />
          ) : viewMode === 'calendar' ? (
            <Calendar
              selectedDate={selectedDate}
              onSelectDate={(date) => {
                setSelectedDate(date);
                setViewMode('detail');
              }}
              events={sampleEvents}
              daySummaries={daySummaries}
            />
          ) : viewMode === 'detail' ? (
            <Transaction
              dateString={selectedDate}
              transactionsByDate={SAMPLE_TRANSACTIONS}
              categoryColors={categoryColors}
              categoryIcons={CATEGORY_STICKERS}
              onClose={() => setViewMode('calendar')}
              onAdd={() => setViewMode('add')}
              onEdit={(tx) => {
                setEditingTx(tx);
                setViewMode('edit');
              }}
              onDelete={(txId) => {
                alert(`삭제: ID ${txId}`);
              }}
            />
          ) : (
            <TransactionForm
              mode={viewMode === 'edit' ? 'edit' : 'add'}
              transaction={editingTx ?? undefined}
              dateString={selectedDate}
              categoryOptions={CATEGORY_LIST}
              petList={PET_LIST}
              onSave={(data) => {
                console.log(viewMode === 'edit' ? '저장:' : '추가:', data);
                setEditingTx(null);
                setViewMode('detail');
              }}
              onCancel={() => {
                setEditingTx(null);
                setViewMode('detail');
              }}
            />
          )}
        </div>

        {/* ====== 우측: 거래 내역 (항상 표시) ====== */}
        <div className="h-full overflow-hidden rounded-xl">
          <div className="h-full">
            <TransactionHistoryList
              data={filteredTransactions}
              emptyMessage="조건에 맞는 거래 내역이 없습니다"
              animated={true}
              headerRight={historyFilters}
              onRowClick={(tx) => {
                setHistoryModalTx({
                  id: tx.id,
                  store: tx.store,
                  amount: tx.amount,
                  category: tx.category,
                  time: tx.time,
                  isPet: tx.isPet,
                  pets: tx.pets,
                });
                setViewMode('calendar');
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
