import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import type { GetServerSideProps } from 'next';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar } from '@/features/calendar';
import type { DaySummary } from '@/features/calendar';
import { Transaction, TransactionFormRouter as TransactionForm, TransactionEditForm, useLedgerData } from '@/features/transaction';
import type { TransactionItem, SubItem } from '@/features/transaction';
import { CATEGORY_COLORS, CATEGORY_IMAGE_URLS } from '@/shared/constants/categories';
import { useCategories } from '@/shared/context/CategoryContext';
import { getMonthlyLedgerSummary } from '@/features/calendar/api/getMonthlyLedgerSummaryApi';
import { getDailyLedgerDetail } from '@/features/calendar/api/getDailyLedgerDetailApi';
import type { DailyLedgerDetail } from '@/features/calendar/types/calendarApi';
import { useUser } from '@/features/user/context/UserContext';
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
      subItems,
    });
  }
  return items;
};

interface LedgerPageProps {
  initialSummaries: Record<string, DaySummary> | null;
}

export const getServerSideProps: GetServerSideProps<LedgerPageProps> = async () => {
  const base = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
  const now = new Date();
  let initialSummaries: Record<string, DaySummary> | null = null;
  try {
    const res = await fetch(`${base}/api/v1/transactions/ledger/monthly/summary?year=${now.getFullYear()}&month=${now.getMonth() + 1}`);
    const json = await res.json();
    if (json.data) {
      const summaries: Record<string, DaySummary> = {};
      for (const day of json.data.days) {
        summaries[day.date] = { totalAmount: day.dailyTotal };
      }
      initialSummaries = summaries;
    }
  } catch (e) {
    console.error('[SSR] 가계부 데이터 로딩 실패:', e);
  }
  return { props: { initialSummaries } };
};

export default function LedgerPage({ initialSummaries }: LedgerPageProps) {
  const today = new Date();
  const router = useRouter();
  const nowMonth = { year: today.getFullYear(), month: today.getMonth() + 1 };
  const [selectedDate, setSelectedDate] = useState<string | undefined>();
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [editingTx, setEditingTx] = useState<TransactionItem | null>(null);
  const [currentMonth, setCurrentMonth] = useState(nowMonth);

  // 캘린더용 데이터 (월 변경에 따라 바뀜)
  const [daySummaries, setDaySummaries] = useState<Record<string, DaySummary>>(initialSummaries || {});
  const [transactionsByDate, setTransactionsByDate] = useState<Record<string, TransactionItem[]>>({});
  const [loading, setLoading] = useState(false);

  // 요약카드 전용 데이터 (항상 현재 달 고정)
  const [nowDaySummaries, setNowDaySummaries] = useState<Record<string, DaySummary>>(initialSummaries || {});
  const [nowPrevDaySummaries, setNowPrevDaySummaries] = useState<Record<string, DaySummary>>({});
  const [topCategory, setTopCategory] = useState<string | null>(null);

  // 유저 프로필 (payerName 비교용)
  const { user } = useUser();
  const myNickname = user?.nickname ?? '';

  // 카테고리
  const { categoryNames } = useCategories();

  // 현재 달 총 지출 (요약카드용, 항상 고정)
  const monthlyTotal = useMemo(() => {
    return Object.values(nowDaySummaries).reduce((sum, day) => sum + Math.abs(day.totalAmount), 0);
  }, [nowDaySummaries]);

  // 지난 달 총 지출 (요약카드용)
  const prevMonthlyTotal = useMemo(() => {
    return Object.values(nowPrevDaySummaries).reduce((sum, day) => sum + Math.abs(day.totalAmount), 0);
  }, [nowPrevDaySummaries]);

  // 전월 대비 차이
  const diffFromPrev = monthlyTotal - prevMonthlyTotal;

  // 캘린더용 월별 요약 API 호출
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

  // 요약카드용: 현재 달 + 지난 달 + 카테고리 로딩 (최초 1회)
  useEffect(() => {
    const y = nowMonth.year, m = nowMonth.month;
    // 현재 달
    getMonthlyLedgerSummary(y, m).then(res => {
      const summaries: Record<string, DaySummary> = {};
      for (const day of res.data.days) summaries[day.date] = { totalAmount: day.dailyTotal };
      setNowDaySummaries(summaries);
    }).catch(() => {});
    // 지난 달
    let py = y, pm = m - 1;
    if (pm < 1) { pm = 12; py -= 1; }
    getMonthlyLedgerSummary(py, pm).then(res => {
      const summaries: Record<string, DaySummary> = {};
      for (const day of res.data.days) summaries[day.date] = { totalAmount: day.dailyTotal };
      setNowPrevDaySummaries(summaries);
    }).catch(() => setNowPrevDaySummaries({}));
    // 최다 소비 카테고리
    fetch(`/api/v1/dashboard/monthly/summary?year=${y}&month=${m}`)
      .then(r => r.json())
      .then(json => {
        const cats = json.data?.categoryExpenses;
        if (cats && cats.length > 0) {
          const top = cats.reduce((a: any, b: any) => a.amount > b.amount ? a : b);
          setTopCategory(top.name);
        }
      })
      .catch(() => {});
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
    if (!initialSummaries) {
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
                    {nowMonth.month}월 한달 간 총 지출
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
                    const daysInMonth = new Date(nowMonth.year, nowMonth.month, 0).getDate();

                    // 이번 달 누적
                    const curDaily: number[] = [];
                    for (let d = 1; d <= daysInMonth; d++) {
                      const key = `${nowMonth.year}-${String(nowMonth.month).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                      curDaily.push(Math.abs(nowDaySummaries[key]?.totalAmount ?? 0));
                    }
                    const curCum: number[] = [];
                    let cs = 0;
                    for (const a of curDaily) { cs += a; curCum.push(cs); }

                    // 지난 달 누적
                    let py = nowMonth.year, pm = nowMonth.month - 1;
                    if (pm < 1) { pm = 12; py -= 1; }
                    const prevDaysInMonth = new Date(py, pm, 0).getDate();
                    const prevDaily: number[] = [];
                    for (let d = 1; d <= prevDaysInMonth; d++) {
                      const key = `${py}-${String(pm).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                      prevDaily.push(Math.abs(nowPrevDaySummaries[key]?.totalAmount ?? 0));
                    }
                    const prevCum: number[] = [];
                    let ps = 0;
                    for (const a of prevDaily) { ps += a; prevCum.push(ps); }

                    // 이번 달 오늘까지
                    const todayDate = new Date();
                    const currentDay = (nowMonth.year === todayDate.getFullYear() && nowMonth.month === todayDate.getMonth() + 1) ? todayDate.getDate() : daysInMonth;

                    // 공통 Y축 스케일
                    const maxVal = Math.max(...prevCum, ...curCum.slice(0, currentDay), 1);
                    const maxDays = Math.max(daysInMonth, prevDaysInMonth);
                    const W = 130, H = 48, PAD = 3;

                    // 지난 달 포인트 (전체)
                    const prevPoints = prevCum.map((v, i) => {
                      const x = PAD + (i / (maxDays - 1)) * (W - PAD * 2);
                      const y = H - PAD - (v / maxVal) * (H - PAD * 2);
                      return `${x},${y}`;
                    });

                    // 이번 달 포인트 (오늘까지)
                    const curPoints = curCum.slice(0, currentDay).map((v, i) => {
                      const x = PAD + (i / (maxDays - 1)) * (W - PAD * 2);
                      const y = H - PAD - (v / maxVal) * (H - PAD * 2);
                      return `${x},${y}`;
                    });

                    if (prevPoints.length < 2 && curPoints.length < 2) return null;

                    const lastCurPt = curPoints.length > 0 ? curPoints[curPoints.length - 1].split(',') : null;

                    return (
                      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ flexShrink: 0 }}>
                        {/* 지난 달 (회색, 전체) */}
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
                        {/* 이번 달 (파란색/빨간색, 오늘까지) */}
                        {curPoints.length >= 2 && (
                          <polyline
                            fill="none"
                            stroke={diffFromPrev > 0 ? '#ff6b6b' : '#4dabf7'}
                            strokeWidth="2.5"
                            points={curPoints.join(' ')}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                        {/* 현재 위치 점 */}
                        {lastCurPt && (
                          <circle cx={lastCurPt[0]} cy={lastCurPt[1]} r="3.5"
                            fill={diffFromPrev > 0 ? '#ff6b6b' : '#4dabf7'}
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
              petList={[]}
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
