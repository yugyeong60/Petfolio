import React from 'react';
import Card from '@/shared/components/common/Card';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import type { DashboardData } from '@/features/finance/types/dashboard';

/** 이번 달 요약 카드 */
export const SummaryCard = ({ monthlySummary }: { monthlySummary: DashboardData['monthlySummary'] }) => (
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

export default SummaryCard;
