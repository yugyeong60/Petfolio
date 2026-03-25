import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import type { GetServerSideProps } from 'next';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar } from '@/features/calendar';
import type { DaySummary } from '@/features/calendar';
import { Transaction, TransactionFormRouter as TransactionForm, TransactionEditForm, useLedgerData } from '@/features/transaction';
import type { TransactionItem, SubItem } from '@/features/transaction';
import { CATEGORY_COLORS, CATEGORY_IMAGE_URLS } from '@/shared/constants/categories';
import { request } from '@/api/request';
import { CATEGORY_META } from '@/shared/constants/categories';
import { useCategories } from '@/shared/context/CategoryContext';
import { getMonthlyLedgerSummary } from '@/features/calendar/api/getMonthlyLedgerSummaryApi';
import { getDailyLedgerDetail } from '@/features/calendar/api/getDailyLedgerDetailApi';
import type { DailyLedgerDetail, MonthlyLedgerSummary } from '@/features/calendar/types/calendarApi';
import { postManualLedger } from '@/features/transaction/api/postManualLedgerApi';
import { useUser } from '@/features/user/context/UserContext';
import { usePets } from '@/features/pet/context/PetContext';
import Card from '@/shared/components/common/Card';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { Badge } from '@/shared/components/common/Badge';
import { Button } from '@/shared/components/common/Button';
import { useRouter } from 'next/router';

type ViewMode = 'calendar' | 'detail' | 'edit' | 'add';

/* ── 토스 스타일 전환 애니메이션 ── */
const pageVariants = {
  enter: { opacity: 0, y: 30 },
  center: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};
const pageTransition = { duration: 0.35, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] };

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
      iconSrc: group[0].stickerImageUrl || undefined,
      subItems,
    });
  }
  return items;
};

interface LedgerPageProps {
  initialSummary: MonthlyLedgerSummary | null;
}

export const getServerSideProps: GetServerSideProps<LedgerPageProps> = async () => {
  const base = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
  const now = new Date();
  let initialSummary: MonthlyLedgerSummary | null = null;
  try {
    const res = await fetch(`${base}/api/v1/transactions/ledger/monthly/summary?year=${now.getFullYear()}&month=${now.getMonth() + 1}`);
    const json = await res.json();
    if (json.data) {
      initialSummary = json.data;
    }
  } catch (e) {
    console.error('[SSR] 가계부 데이터 로딩 실패:', e);
  }
  return { props: { initialSummary } };
};

export default function LedgerPage({ initialSummary }: LedgerPageProps) {
  const today = new Date();
  const router = useRouter();
  const nowMonth = { year: today.getFullYear(), month: today.getMonth() + 1 };
  const [selectedDate, setSelectedDate] = useState<string | undefined>();
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [editingTx, setEditingTx] = useState<TransactionItem | null>(null);
  const [currentMonth, setCurrentMonth] = useState(nowMonth);

  // 캘린더용 데이터 및 요약 (월 변경에 따라 바뀜)
  const [monthlySummary, setMonthlySummary] = useState<MonthlyLedgerSummary | null>(initialSummary);
  const [transactionsByDate, setTransactionsByDate] = useState<Record<string, TransactionItem[]>>({});
  const [loading, setLoading] = useState(false);

  const daySummaries = useMemo(() => {
    if (!monthlySummary?.days) return {};
    const res: Record<string, DaySummary> = {};
    for (const day of monthlySummary.days) {
      res[day.date] = { totalAmount: day.dailyTotal };
    }
    return res;
  }, [monthlySummary]);

  // 유저 프로필 (payerName 비교용)
  const { user } = useUser();
  const myNickname = user?.nickname ?? '';

  // 카테고리
  const { categoryNames } = useCategories();

  // 펫 목록
  const { pets: globalPets } = usePets();

  // 현재 달/이전 달 총 지출 (요약카드용)
  const monthlyTotal = monthlySummary?.monthlyTotalExpense || 0;
  const topCategory = monthlySummary?.topCategory?.categoryName || null;

  // 캘린더용 월별 요약 API 호출
  const fetchMonthlySummary = useCallback(async (year: number, month: number) => {
    setLoading(true);
    try {
      const res = await getMonthlyLedgerSummary(year, month);
      setMonthlySummary(res.data);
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

  // CSR fallback: only refetch if SSR didn't provide data
  useEffect(() => {
    if (!initialSummary) {
      fetchMonthlySummary(today.getFullYear(), today.getMonth() + 1);
    }
  }, []);

  // useLedgerData 훅
  const { calendarEvents } = useLedgerData({
    transactions: transactionsByDate,
    startDate: '',
    endDate: '',
    petFilter: 'all',
  });

  // 월 변경 (캘린더만)
  const handleMonthChange = useCallback((year: number, month: number) => {
    const m = month + 1;
    setCurrentMonth({ year, month: m });
    fetchMonthlySummary(year, m);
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
            {/* ─── 월별 지출 요약 카드 ─── */}
            <Card elevation="low" radius="large" withBorder clickable onClick={() => router.push('/dashboard')}>
              <Box
                padding="medium"
                paddingHorizontal="large"
                direction="column"
                gap="xsmall"
                htmlStyle={{
                  background: 'linear-gradient(135deg, var(--color-pet-grad-start), var(--color-pet-grad-end))',
                }}
              >
                <Box direction="row" alignItems="center" justifyContent="space-between">
                  <Paragraph typography="st7" fontWeight="medium" color="var(--color-pet-text-sub)">
                    {currentMonth.month}월 한달 간 총 지출
                  </Paragraph>
                </Box>

                {/* 금액 + 비교 스파크라인 */}
                <div className="flex items-center justify-between">
                  <div className="flex flex-col">
                    <Paragraph typography="t2" fontWeight="bold" color="var(--color-pet-text)">
                      {monthlyTotal > 0 ? `₩${monthlyTotal.toLocaleString()}` : '—'}
                    </Paragraph>
                  </div>

                  {/* 비교 스파크라인 그래프 */}
                  {(() => {
                    const curCumList = monthlySummary?.currentMonthTrend || [];
                    const prevCumList = monthlySummary?.lastMonthTrend || [];

                    if (curCumList.length === 0 && prevCumList.length === 0) return null;

                    const curCum = curCumList.map(t => t.cumulativeAmount);
                    const prevCum = prevCumList.map(t => t.cumulativeAmount);

                    const daysInMonth = new Date(currentMonth.year, currentMonth.month, 0).getDate();
                    let py = currentMonth.year, pm = currentMonth.month - 1;
                    if (pm < 1) { pm = 12; py -= 1; }
                    const prevDaysInMonth = new Date(py, pm, 0).getDate();
                    
                    const maxVal = Math.max(...prevCum, ...curCum, 1);
                    const maxDays = Math.max(daysInMonth, prevDaysInMonth);
                    const W = 130, H = 48, PAD = 3;

                    // 지난 달 포인트
                    const prevPoints = prevCumList.map(t => {
                      const x = PAD + ((t.day - 1) / (maxDays - 1)) * (W - PAD * 2);
                      const y = H - PAD - (t.cumulativeAmount / maxVal) * (H - PAD * 2);
                      return `${x},${y}`;
                    });

                    // 이번 달 포인트
                    const curPoints = curCumList.map(t => {
                      const x = PAD + ((t.day - 1) / (maxDays - 1)) * (W - PAD * 2);
                      const y = H - PAD - (t.cumulativeAmount / maxVal) * (H - PAD * 2);
                      return `${x},${y}`;
                    });

                    if (prevPoints.length < 2 && curPoints.length < 2) return null;

                    const lastCurPt = curPoints.length > 0 ? curPoints[curPoints.length - 1].split(',') : null;
                    
                    const curTotal = curCum.length > 0 ? curCum[curCum.length - 1] : 0;
                    const prevTotal = prevCum.length > 0 ? prevCum[prevCum.length - 1] : 0;
                    const diff = curTotal - prevTotal;

                    return (
                      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ flexShrink: 0 }}>
                        {/* 지난 달 (회색) */}
                        {prevPoints.length >= 2 && (
                          <polyline
                            fill="none"
                            stroke="var(--color-pet-text-muted, #ccc)"
                            strokeWidth="1.5"
                            points={prevPoints.join(' ')}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            opacity="0.5"
                          />
                        )}
                        {/* 이번 달 (초과에 따라 다른 색) */}
                        {curPoints.length >= 2 && (
                          <polyline
                            fill="none"
                            stroke={diff > 0 ? '#ff6b6b' : '#4dabf7'}
                            strokeWidth="2.5"
                            points={curPoints.join(' ')}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                        {/* 현재 위치 점 */}
                        {lastCurPt && (
                          <circle cx={lastCurPt[0]} cy={lastCurPt[1]} r="3.5"
                            fill={diff > 0 ? '#ff6b6b' : '#4dabf7'}
                          />
                        )}
                      </svg>
                    );
                  })()}
                </div>

                {/* 이번 달 최다 소비 카테고리 */}
                {topCategory && (
                  <Paragraph typography="st7" fontWeight="semibold" color="var(--color-pet-text-sub)">
                    이번달에 <span style={{ color: 'var(--color-pet-text)', fontWeight: 700 }}>[{topCategory}]</span> 소비를 많이 했어요
                  </Paragraph>
                )}
              </Box>
            </Card>

            <div style={{ height: 12 }} />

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
              categoryIcons={CATEGORY_IMAGE_URLS}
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
              categoryOptions={categoryNames}
              petList={globalPets.map(p => p.name)}
              onSave={async (data) => {
                // 수동 등록 API 호출
                if (viewMode === 'add' && selectedDate) {
                  try {
                    for (const item of (data as any).items || []) {
                      const catMeta = CATEGORY_META.find(c => c.name === item.what);
                      const petAllocations = (item.whom || []).map((petName: string) => {
                        const pet = globalPets.find(p => p.name === petName);
                        return {
                          petId: pet?.id || 0,
                          allocatedAmount: Math.round(item.amount / Math.max(item.whom.length, 1)),
                        };
                      });
                      await postManualLedger({
                        transactionDate: `${selectedDate}T12:00:00`,
                        merchantName: editingTx?.store || '수동 입력',
                        amount: item.amount,
                        categoryId: catMeta?.id || 8,
                        memo: '',
                        petAllocations,
                      });
                    }
                    // 성공 후 다시 일간 데이터 로드
                    await fetchDailyDetail(selectedDate);
                    fetchMonthlySummary(currentMonth.year, currentMonth.month);
                  } catch (err) {
                    console.error('[수동 등록 실패]', err);
                  }
                }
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
