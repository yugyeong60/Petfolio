import React, { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar } from '@/features/calendar';
import type { DaySummary } from '@/features/calendar';
import { Transaction, TransactionFormRouter as TransactionForm, TransactionEditForm, useLedgerData } from '@/features/transaction';
import type { TransactionItem, SubItem } from '@/features/transaction';
import { CATEGORY_COLORS, CATEGORY_STICKERS, CATEGORY_LIST, PET_LIST } from '@/shared/constants/categories';
import { getMonthlyLedgerSummary } from '@/features/calendar/api/getMonthlyLedgerSummaryApi';
import { getDailyLedgerDetail } from '@/features/calendar/api/getDailyLedgerDetailApi';
import type { DailyLedgerDetail } from '@/features/calendar/types/calendarApi';
import { request } from '@/api/request';

type ViewMode = 'calendar' | 'detail' | 'edit' | 'add';

/* ── 토스 스타일 전환 애니메이션 ── */
const pageVariants = {
  enter: { opacity: 0, y: 30 },
  center: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};
const pageTransition = { duration: 0.35, ease: [0.25, 0.1, 0.25, 1] };

let subItemId = 1;
const genSubId = () => `sub-${subItemId++}`;

/** 거래 단위 그룹핑: merchant+payer 기준 → 하나의 TransactionItem (subItems 포함) */
const groupDetailsToTransactions = (details: DailyLedgerDetail[], myNickname: string): TransactionItem[] => {
  const groups = new Map<string, DailyLedgerDetail[]>();
  for (const d of details) {
    const key = `${d.merchantName}__${d.payerName}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(d);
  }

  const items: TransactionItem[] = [];
  let id = 1;
  for (const [, group] of groups) {
    const allPets = [...new Set(group.flatMap((d) => d.petNames))];
    const allCategories = [...new Set(group.map((d) => d.categoryName))];
    const totalAmount = group.reduce((sum, d) => sum + d.amount, 0);
    const payer = group[0].payerName;
    const displayPayer = (myNickname && payer === myNickname) ? '나' : payer;
    const primaryCategory = allCategories[0];

    const subItems: SubItem[] = group.map((d) => ({
      id: genSubId(),
      what: d.categoryName,
      whom: d.petNames,
      amount: d.amount,
    }));

    items.push({
      id: String(id++),
      store: group[0].merchantName,
      amount: totalAmount,
      category: allCategories.length > 1 ? allCategories.join(', ') : primaryCategory,
      time: '',
      isPet: allPets.length > 0,
      pets: allPets,
      recordedBy: displayPayer,
      categoryColor: CATEGORY_COLORS[primaryCategory] || '#888',
      subItems,
    });
  }
  return items;
};

export default function LedgerPage() {
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState<string | undefined>();
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [editingTx, setEditingTx] = useState<TransactionItem | null>(null);

  // API 데이터 상태
  const [daySummaries, setDaySummaries] = useState<Record<string, DaySummary>>({});
  const [transactionsByDate, setTransactionsByDate] = useState<Record<string, TransactionItem[]>>({});
  const [loading, setLoading] = useState(false);

  // 유저 프로필 (payerName 비교용)
  const [myNickname, setMyNickname] = useState<string>('');

  // 유저 프로필 fetch
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await request<{ status: number; data: { nickname: string } }>('/api/v1/users/me', 'GET');
        setMyNickname(res.data.nickname);
      } catch (err) {
        console.error('[프로필 API fetch 실패]', err);
      }
    };
    fetchProfile();
  }, []);

  // 월별 요약 API 호출
  const fetchMonthlySummary = useCallback(async (year: number, month: number) => {
    setLoading(true);
    try {
      const res = await getMonthlyLedgerSummary(year, month);
      const data = res.data;
      const summaries: Record<string, DaySummary> = {};
      for (const day of data.days) {
        summaries[day.date] = { totalAmount: day.dailyTotal };
      }
      setDaySummaries(summaries);
    } catch (err) {
      console.error('[월간 가계부 API fetch 실패]', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // 일간 상세 API 호출 → 거래 단위로 그룹핑 + subItems 포함
  const fetchDailyDetail = useCallback(async (date: string) => {
    try {
      const res = await getDailyLedgerDetail(date);
      const details = res.data || [];
      const grouped = groupDetailsToTransactions(details, myNickname);
      setTransactionsByDate((prev) => ({ ...prev, [date]: grouped }));
    } catch (err) {
      console.error('[일간 가계부 API fetch 실패]', err);
      setTransactionsByDate((prev) => ({ ...prev, [date]: [] }));
    }
  }, [myNickname]);

  // 초기 로드
  useEffect(() => {
    fetchMonthlySummary(today.getFullYear(), today.getMonth() + 1);
  }, []);

  // useLedgerData 훅
  const { calendarEvents } = useLedgerData({
    transactions: transactionsByDate,
    startDate: '',
    endDate: '',
    petFilter: 'all',
  });

  // 월 변경
  const handleMonthChange = useCallback((year: number, month: number) => {
    fetchMonthlySummary(year, month + 1);
  }, [fetchMonthlySummary]);

  // 날짜 선택 → 거래 목록 표시
  const handleSelectDate = useCallback((date: string) => {
    setSelectedDate(date);
    fetchDailyDetail(date).then(() => {
      setViewMode('detail');
    });
  }, [fetchDailyDetail]);

  // 거래 클릭 → 바로 편집 폼 (subItems 포함)
  const handleEdit = useCallback((tx: TransactionItem) => {
    setEditingTx(tx);
    setViewMode('edit');
  }, []);

  // 뒤로가기
  const handleClose = useCallback(() => {
    setViewMode('calendar');
  }, []);

  return (
    <div className="max-w-[500px] mx-auto overflow-hidden">
      <AnimatePresence mode="wait">
        {viewMode === 'calendar' && (
          <motion.div
            key="calendar"
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={pageTransition}
          >
            <Calendar
              selectedDate={selectedDate}
              onSelectDate={handleSelectDate}
              events={calendarEvents}
              daySummaries={daySummaries}
              onMonthChange={handleMonthChange}
            />
          </motion.div>
        )}

        {viewMode === 'detail' && (
          <motion.div
            key="detail"
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={pageTransition}
          >
            <Transaction
              dateString={selectedDate}
              transactionsByDate={transactionsByDate}
              categoryColors={CATEGORY_COLORS}
              categoryIcons={CATEGORY_STICKERS}
              onClose={handleClose}
              onAdd={() => setViewMode('add')}
              onEdit={handleEdit}
              onDelete={(_txId) => {}}
            />
          </motion.div>
        )}

        {(viewMode === 'edit' || viewMode === 'add') && (
          <motion.div
            key="form"
            variants={pageVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={pageTransition}
          >
            <TransactionForm
              mode={viewMode === 'edit' ? 'edit' : 'add'}
              transaction={editingTx ?? undefined}
              dateString={selectedDate}
              categoryOptions={CATEGORY_LIST}
              petList={PET_LIST}
              onSave={(data) => {
                setEditingTx(null);
                setViewMode('detail');
              }}
              onCancel={() => {
                setEditingTx(null);
                setViewMode('detail');
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
