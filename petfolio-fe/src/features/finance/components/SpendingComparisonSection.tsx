import React from 'react';
import Card from '@/shared/components/common/Card';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { NormalDistributionChart, StatBox } from '@/features/finance';
import type { DashboardData } from '@/features/finance/types/dashboard';

const formatMoney = (val: number) => {
  if (val >= 10000) {
    const man = val / 10000;
    return `${Number.isInteger(man) ? man : man.toFixed(1)}만`;
  }
  return val.toLocaleString();
};

/** 지출 비교 분석 섹션 */
export const SpendingComparisonSection = ({ spendingAnalysis, showChart = true }: { spendingAnalysis: DashboardData['spendingAnalysis']; showChart?: boolean }) => (
  <Card elevation="low" radius="large" withBorder>
    <Box padding="medium" paddingHorizontal="large" direction="column">
      <Paragraph typography="st7" fontWeight="bold" color="var(--color-pet-text-muted)">
        다른 반려인 대비
      </Paragraph>
      <Paragraph typography="t5" fontWeight="bold" color="var(--color-pet-text)">
        지출 비교
      </Paragraph>
    </Box>

    {showChart && (
      <Box paddingHorizontal="medium" paddingVertical="xsmall">
        <NormalDistributionChart analysisData={spendingAnalysis} />
      </Box>
    )}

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

export default SpendingComparisonSection;
