import React, { useState, useEffect } from 'react';
import { DynamicPolygonChart, NormalDistributionChart, StatBox, RankingPodium } from '@/features/finance';
import type { RankingEntry } from '@/features/finance';
import Tab from '@/shared/components/common/Tab';
import Card from '@/shared/components/common/Card';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { Badge } from '@/shared/components/common/Badge';

const PawIcon = () => (
  <svg viewBox="0 0 40 40" className="w-10 h-10 fill-pet-paw opacity-50">
    <ellipse cx="20" cy="26" rx="8" ry="7" />
    <circle cx="12" cy="16" r="4" />
    <circle cx="20" cy="13" r="4" />
    <circle cx="28" cy="16" r="4" />
  </svg>
);

interface DashboardData {
  categorySpending: {
    data: number[];
    labels: string[];
  };
  spendingAnalysis: {
    mySpending: number;
    averageSpending: number;
    standardDeviation: number;
    comparisonCount: number;
    topPercentage: number;
  };
  monthlySummary: {
    totalSpending: number;
    petCount: number;
    transactionCount: number;
  };
  ranking: RankingEntry[];
}

const TABS = ['랭킹', '소비 현황', '전체 현황'] as const;
type TabType = typeof TABS[number];

const formatMoney = (val: number) => {
  if (val >= 10000) {
    const man = val / 10000;
    return `${Number.isInteger(man) ? man : man.toFixed(1)}만`;
  }
  return val.toLocaleString();
};

/** 이번 달 요약 카드 */
const SummaryCard = ({ monthlySummary }: { monthlySummary: DashboardData['monthlySummary'] }) => (
  <Card elevation="low" radius="large" withBorder>
    <Box
      padding="medium"
      paddingHorizontal="large"
      direction="column"
      gap="small"
      htmlStyle={{
        background: 'linear-gradient(135deg, var(--color-pet-grad-start), var(--color-pet-grad-end))',
      }}
    >
      <Paragraph typography="st7" fontWeight="medium" color="var(--color-pet-text-sub)">
        이번 달 총 지출
      </Paragraph>
      <Paragraph typography="t1" fontWeight="bold" color="var(--color-pet-text)">
        ₩{monthlySummary.totalSpending.toLocaleString()}
      </Paragraph>
      <Box direction="row" gap="medium" alignItems="center">
        <Box direction="row" gap="xsmall" alignItems="center">
          <span className="text-[0.85em]">🐾</span>
          <Paragraph typography="st7" fontWeight="bold" color="var(--color-pet-text-sub)">
            반려동물 {monthlySummary.petCount}마리
          </Paragraph>
        </Box>
        <Box direction="row" gap="xsmall" alignItems="center">
          <span className="text-[0.85em]">💳</span>
          <Paragraph typography="st7" fontWeight="bold" color="var(--color-pet-text-sub)">
            거래 {monthlySummary.transactionCount}건
          </Paragraph>
        </Box>
      </Box>
    </Box>
  </Card>
);

/** 카테고리별 지출 분석 섹션 */
const CategorySpendingSection = ({ categorySpending }: { categorySpending: DashboardData['categorySpending'] }) => (
  <Card elevation="low" radius="large" withBorder>
    <Box padding="medium" paddingHorizontal="large" direction="column">
      <Paragraph typography="st7" fontWeight="bold" color="var(--color-pet-text-muted)">
        카테고리별
      </Paragraph>
      <Paragraph typography="t5" fontWeight="bold" color="var(--color-pet-text)">
        지출 분석
      </Paragraph>
    </Box>

    <Box direction="column" alignItems="center" htmlStyle={{ marginTop: '-0.5em', marginBottom: '-0.5em' }}>
      <DynamicPolygonChart
        data={categorySpending.data}
        labels={categorySpending.labels}
        centerChild={<PawIcon />}
      />
    </Box>

    {/* TOP 3 프로그레스 바 */}
    <Box padding="medium" paddingHorizontal="large" direction="column" gap="small">
      {categorySpending.labels.slice(0, 3).map((label, idx) => {
        const total = categorySpending.data.reduce((s, v) => s + v, 0);
        const pct = total > 0 ? Math.round((categorySpending.data[idx] / total) * 100) : 0;
        return (
          <Box key={label} direction="row" gap="small" alignItems="center">
            <Paragraph typography="st7" fontWeight="semibold" color="var(--color-pet-text)"
              style={{ width: '4em', flexShrink: 0 }}
            >
              {label}
            </Paragraph>
            <div className="flex-1 h-2 rounded-full bg-[var(--color-pet-bg)] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700 ease-out"
                style={{
                  width: `${pct}%`,
                  background: idx === 0
                    ? 'var(--color-pet-brown-warm)'
                    : idx === 1
                      ? 'var(--color-pet-brown-badge)'
                      : 'var(--color-pet-data)',
                }}
              />
            </div>
            <Paragraph typography="st7" fontWeight="bold" color="var(--color-pet-text-muted)"
              style={{ width: '2.5em', textAlign: 'right', flexShrink: 0 }}
            >
              {pct}%
            </Paragraph>
          </Box>
        );
      })}
    </Box>
  </Card>
);

/** 지출 비교 분석 섹션 */
const SpendingComparisonSection = ({ spendingAnalysis }: { spendingAnalysis: DashboardData['spendingAnalysis'] }) => (
  <Card elevation="low" radius="large" withBorder>
    <Box padding="medium" paddingHorizontal="large" direction="column">
      <Paragraph typography="st7" fontWeight="bold" color="var(--color-pet-text-muted)">
        다른 반려인 대비
      </Paragraph>
      <Paragraph typography="t5" fontWeight="bold" color="var(--color-pet-text)">
        지출 비교
      </Paragraph>
    </Box>

    <Box paddingHorizontal="medium" paddingVertical="xsmall">
      <NormalDistributionChart analysisData={spendingAnalysis} />
    </Box>

    <Box padding="medium" paddingHorizontal="large">
      <StatBox
        items={[
          { label: '내 지출', value: `₩${formatMoney(spendingAnalysis.mySpending)}` },
          { label: '평균', value: `₩${formatMoney(spendingAnalysis.averageSpending)}` },
          { label: '비교', value: `${spendingAnalysis.comparisonCount.toLocaleString()}명` },
        ]}
      />
    </Box>
  </Card>
);

/** 랭킹 섹션 */
const RankingSection = ({ ranking }: { ranking: RankingEntry[] }) => (
  <Card elevation="low" radius="large" withBorder padding="medium">
    <RankingPodium entries={ranking} />
  </Card>
);

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [activeTabIdx, setActiveTabIdx] = useState(0);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await fetch('/api/v1/dashboard/summary');
        const json = await res.json();
        if (json.data) {
          setData(json.data);
        }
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

        {/* ── 탭 콘텐츠 ── */}

        {/* 랭킹 탭 */}
        {activeTab === '랭킹' && (
          <Box direction="column" gap="medium" fullWidth>
            <SummaryCard monthlySummary={monthlySummary} />
            <RankingSection ranking={ranking} />
          </Box>
        )}

        {/* 소비 현황 탭 */}
        {activeTab === '소비 현황' && (
          <Box direction="column" gap="medium" fullWidth>
            <CategorySpendingSection categorySpending={categorySpending} />
            <SpendingComparisonSection spendingAnalysis={spendingAnalysis} />
          </Box>
        )}

        {/* 전체 현황 탭 */}
        {activeTab === '전체 현황' && (
          <Box direction="column" gap="medium" fullWidth>
            <SpendingComparisonSection spendingAnalysis={spendingAnalysis} />
          </Box>
        )}

      </Box>
    </div>
  );
}
