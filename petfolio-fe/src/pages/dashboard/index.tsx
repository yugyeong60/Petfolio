import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Image from 'next/image';
import Tab from '@/shared/components/common/Tab';
import Card from '@/shared/components/common/Card';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { Button } from '@/shared/components/common/Button';
import type { DashboardData } from '@/features/finance/types/dashboard';
import { SummaryCard } from '@/features/finance/components/SummaryCard';
import { CategorySpendingSection } from '@/features/finance/components/CategorySpendingSection';
import { SpendingComparisonSection } from '@/features/finance/components/SpendingComparisonSection';
import { RankingSection } from '@/features/finance/components/RankingSection';

const TABS = ['랭킹', '소비 현황', '전체 현황'] as const;

interface Pet {
  id: number;
  name: string;
  species: string;
  breed: string;
  weight: number;
}

interface MonthlySummary {
  yearMonth: string;
  monthlyTotalExpense: number;
  categoryExpenses: { id: number; name: string; amount: number }[];
  petExpenses: { id: number; name: string; amount: number }[];
  commonExpense: number;
}

interface PetDetail {
  petId: number;
  petName: string;
  totalAmount: number;
  categoryDetails: { categoryId: number; categoryName: string; amount: number }[];
}

export default function DashboardPage() {
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedPetFilter, setSelectedPetFilter] = useState<string>('ALL');

  const [data, setData] = useState<DashboardData | null>(null);
  const [pets, setPets] = useState<Pet[]>([]);
  const [monthlySummary, setMonthlySummary] = useState<MonthlySummary | null>(null);
  const [petsDetail, setPetsDetail] = useState<PetDetail[]>([]);
  const [activeTabIdx, setActiveTabIdx] = useState(0);

  useEffect(() => {
    fetch('/api/v1/pets')
      .then(r => r.json())
      .then(j => { if (j.data) setPets(j.data); })
      .catch(console.error);
  }, []);

  const loadData = useCallback(async (year: number, month: number) => {
    try {
      const [dashRes, summaryRes, petsDetailRes] = await Promise.all([
        fetch('/api/v1/dashboard/summary'),
        fetch(`/api/v1/dashboard/monthly/summary?year=${year}&month=${month}`),
        fetch(`/api/v1/dashboard/monthly/pets-detail?year=${year}&month=${month}`),
      ]);
      const [dashJson, summaryJson, petsDetailJson] = await Promise.all([
        dashRes.json(),
        summaryRes.json(),
        petsDetailRes.json(),
      ]);
      if (dashJson.data) setData(dashJson.data);
      if (summaryJson.data) setMonthlySummary(summaryJson.data);
      if (petsDetailJson.data) setPetsDetail(petsDetailJson.data);
    } catch (err) {
      console.error('대시보드 데이터 로딩 실패:', err);
    }
  }, []);

  useEffect(() => {
    loadData(selectedYear, selectedMonth);
  }, [selectedYear, selectedMonth, loadData]);

  const goMonth = (dir: -1 | 1) => {
    let y = selectedYear;
    let m = selectedMonth + dir;
    if (m < 1) { m = 12; y -= 1; }
    if (m > 12) { m = 1; y += 1; }
    setSelectedYear(y);
    setSelectedMonth(m);
  };

  /* ─── 펫별 필터링 ─── */
  const filteredDashboardData = useMemo(() => {
    if (!data || !monthlySummary) return data;
    if (selectedPetFilter === 'ALL') {
      return {
        ...data,
        monthlySummary: {
          ...data.monthlySummary,
          totalSpending: monthlySummary.monthlyTotalExpense,
          petCount: monthlySummary.petExpenses.length,
        },
      };
    }
    const petExpense = monthlySummary.petExpenses.find(pe => pe.name === selectedPetFilter);
    return {
      ...data,
      monthlySummary: {
        ...data.monthlySummary,
        totalSpending: petExpense?.amount ?? 0,
        petCount: petExpense ? 1 : 0,
      },
    };
  }, [data, monthlySummary, selectedPetFilter]);

  const petFilterOptions = useMemo(() => {
    const options: { key: string; label: string }[] = [{ key: 'ALL', label: '전체' }];
    pets.forEach(p => options.push({ key: p.name, label: p.name }));
    return options;
  }, [pets]);

  if (!filteredDashboardData) {
    return (
      <Box direction="column" alignItems="center" justifyContent="center"
        htmlStyle={{ minHeight: '60vh' }}
      >
        <Paragraph typography="t5" color="var(--color-pet-text-muted)" className="animate-pulse">
          로딩 중...
        </Paragraph>
      </Box>
    );
  }

  const { categorySpending, spendingAnalysis, ranking } = filteredDashboardData;
  const activeTab = TABS[activeTabIdx];

  return (
    <div className="max-w-[500px] mx-auto">
      <Box direction="column" gap="medium" fullWidth>

        {/* ─── 필터 섹션 ─── */}
        <Card elevation="low" radius="large" withBorder>
          <Box padding="medium" direction="column" gap="small">
            {/* 월 네비게이션 */}
            <Box direction="row" alignItems="center" justifyContent="center" gap="medium">
              <Button size="small" variant="weak" color="dark"
                onClick={() => goMonth(-1)} aria-label="이전 달"
                htmlStyle={{ borderRadius: '50%', width: 36, height: 36, padding: 0 }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
              </Button>
              <Paragraph typography="st5" fontWeight="bold" color="var(--color-pet-text)">
                {selectedYear}년 {selectedMonth}월
              </Paragraph>
              <Button size="small" variant="weak" color="dark"
                onClick={() => goMonth(1)} aria-label="다음 달"
                htmlStyle={{ borderRadius: '50%', width: 36, height: 36, padding: 0 }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
              </Button>
            </Box>

            {/* 반려동물 필터 칩 */}
            <Box direction="row" gap="xsmall" justifyContent="center" htmlStyle={{ flexWrap: 'wrap' }}>
              {petFilterOptions.map((opt) => (
                <Button
                  key={opt.key}
                  size="small"
                  variant={selectedPetFilter === opt.key ? 'fill' : 'weak'}
                  color={selectedPetFilter === opt.key ? 'dark' : 'dark'}
                  onClick={() => setSelectedPetFilter(opt.key)}
                  htmlStyle={{
                    borderRadius: 20,
                    minWidth: 64,
                    ...(selectedPetFilter !== opt.key && {
                      border: '1px solid var(--color-pet-border, #ede9e3)',
                    }),
                  }}
                >
                  {opt.label}
                </Button>
              ))}
            </Box>
          </Box>
        </Card>

        {/* ─── 탭 ─── */}
        <Tab onChange={setActiveTabIdx} size="large" ariaLabel="대시보드 탭">
          {TABS.map((tab, idx) => (
            <Tab.Item key={tab} selected={activeTabIdx === idx}>
              {tab}
            </Tab.Item>
          ))}
        </Tab>

        {/* ─── 탭 콘텐츠 ─── */}
        {activeTab === '랭킹' && (
          <Box direction="column" gap="medium" fullWidth>
            <SummaryCard monthlySummary={filteredDashboardData.monthlySummary} month={selectedMonth} petName={selectedPetFilter !== 'ALL' ? selectedPetFilter : undefined} />
            <RankingSection ranking={ranking} />
          </Box>
        )}

        {activeTab === '소비 현황' && (
          <Box direction="column" gap="medium" fullWidth>
            <CategorySpendingSection categorySpending={categorySpending} />
          </Box>
        )}

        {activeTab === '전체 현황' && (
          <Box direction="column" gap="medium" fullWidth>
            <SpendingComparisonSection spendingAnalysis={spendingAnalysis} />
          </Box>
        )}

      </Box>
    </div>
  );
}
