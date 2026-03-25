import React from 'react';
import Card from '@/shared/components/common/Card';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import type { DashboardData } from '@/features/finance/types/dashboard';
import DynamicDoughnutChart from './DynamicDoughnutChart';

const PawIcon = () => (
  <span className="text-[2.5rem] opacity-50">🐾</span>
);

/** 카테고리별 지출 분석 섹션 */
export const CategorySpendingSection = ({ categorySpending }: { categorySpending: DashboardData['categorySpending'] }) => (
  <Card elevation="low" radius="large" withBorder>
    <Box padding="medium" paddingHorizontal="large" direction="column">
      <Paragraph typography="st7" fontWeight="bold" color="var(--color-pet-text-muted)">
        카테고리별
      </Paragraph>
      <Paragraph typography="t5" fontWeight="bold" color="var(--color-pet-text)">
        지출 분석
      </Paragraph>
    </Box>

    <Box direction="column" alignItems="center" htmlStyle={{ marginTop: '0.5em', marginBottom: '0.5em' }}>
      <DynamicDoughnutChart
        data={categorySpending.data}
        labels={categorySpending.labels}
        centerChild={<PawIcon />}
      />
    </Box>


  </Card>
);

export default CategorySpendingSection;
