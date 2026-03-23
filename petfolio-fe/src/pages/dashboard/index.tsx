import React, { useState, useEffect } from 'react';
import type { GetServerSideProps } from 'next';
import Tab from '@/shared/components/common/Tab';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { Badge } from '@/shared/components/common/Badge';
import type { DashboardData } from '@/features/finance/types/dashboard';
import { SummaryCard } from '@/features/finance/components/SummaryCard';
import { CategorySpendingSection } from '@/features/finance/components/CategorySpendingSection';
import { SpendingComparisonSection } from '@/features/finance/components/SpendingComparisonSection';
import { RankingSection } from '@/features/finance/components/RankingSection';

const TABS = ['랭킹', '소비 현황', '전체 현황'] as const;

interface DashboardPageProps {
  initialData: DashboardData | null;
}

export const getServerSideProps: GetServerSideProps<DashboardPageProps> = async () => {
  const base = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
  let initialData: DashboardData | null = null;
  try {
    const res = await fetch(`${base}/api/v1/dashboard/summary`);
    const json = await res.json();
    initialData = json.data ?? null;
  } catch (e) {
    console.error('[SSR] 대시보드 데이터 로딩 실패:', e);
  }
  return { props: { initialData } };
};

export default function DashboardPage({ initialData }: DashboardPageProps) {
  const [data, setData] = useState<DashboardData | null>(initialData);
  const [activeTabIdx, setActiveTabIdx] = useState(0);

  // CSR fallback
  useEffect(() => {
    if (initialData) return;
    const fetchDashboard = async () => {
      try {
        const res = await fetch('/api/v1/dashboard/summary');
        const json = await res.json();
        if (json.data) setData(json.data);
      } catch (err) {
        console.error('대시보드 데이터 로딩 실패:', err);
      }
    };
    fetchDashboard();
  }, []);

  if (!data) {
    return (
      <Box direction="column" alignItems="center" justifyContent="center"
        htmlStyle={{ minHeight: '60vh' }}
      >
        <Paragraph typography="t5" color="var(--color-pet-text-muted)"
          className="animate-pulse"
        >
          로딩 중...
        </Paragraph>
      </Box>
    );
  }

  const { categorySpending, spendingAnalysis, monthlySummary, ranking } = data;
  const activeTab = TABS[activeTabIdx];

  return (
    <div className="max-w-[500px] mx-auto">
      <Box direction="column" gap="medium" fullWidth>

        {/* 헤더 */}
        <Box direction="row" justifyContent="space-between" alignItems="center">
          <Paragraph typography="t4" fontWeight="bold" color="var(--color-pet-text)">
            📊 대시보드
          </Paragraph>
          <Badge size="small" color="grey" variant="fill">
            3월 리포트
          </Badge>
        </Box>

        {/* 탭 */}
        <Tab onChange={setActiveTabIdx} size="large" ariaLabel="대시보드 탭">
          {TABS.map((tab, idx) => (
            <Tab.Item key={tab} selected={activeTabIdx === idx}>
              {tab}
            </Tab.Item>
          ))}
        </Tab>

        {/* 탭 콘텐츠 */}
        {activeTab === '랭킹' && (
          <Box direction="column" gap="medium" fullWidth>
            <SummaryCard monthlySummary={monthlySummary} />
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
