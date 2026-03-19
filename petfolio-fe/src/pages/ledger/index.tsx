import React, { useState } from 'react';
import { Calendar } from '@/features/calendar';
import { Transaction, TransactionFormRouter as TransactionForm, TransactionEditForm, useLedgerData } from '@/features/transaction';
import type { TransactionItem } from '@/features/transaction';
import { CATEGORY_COLORS, CATEGORY_STICKERS, CATEGORY_LIST, PET_LIST } from '@/shared/constants/categories';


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

  // 데이터 변환 (커스텀 훅)
  const { calendarEvents, daySummaries } = useLedgerData({
    transactions: SAMPLE_TRANSACTIONS,
    startDate: '',
    endDate: '',
    petFilter: 'all',
  });

  return (
    <div style={{ maxWidth: 500, margin: '0 auto' }}>
      {viewMode === 'calendar' ? (
        <Calendar
          selectedDate={selectedDate}
          onSelectDate={(date) => {
            setSelectedDate(date);
            setViewMode('detail');
          }}
          events={calendarEvents}
          daySummaries={daySummaries}
        />
      ) : viewMode === 'detail' ? (
        <Transaction
          dateString={selectedDate}
          transactionsByDate={SAMPLE_TRANSACTIONS}
          categoryColors={CATEGORY_COLORS}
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
  );
}
