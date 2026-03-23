import React from 'react';
import Card from '@/shared/components/common/Card';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { DynamicPolygonChart } from '@/features/finance';
import type { DashboardData } from '@/features/finance/types/dashboard';

const PawIcon = () => (
  <svg viewBox="0 0 40 40" className="w-10 h-10 fill-pet-paw opacity-50">
    <ellipse cx="20" cy="26" rx="8" ry="7" />
    <circle cx="12" cy="16" r="4" />
    <circle cx="20" cy="13" r="4" />
    <circle cx="28" cy="16" r="4" />
  </svg>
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

export default CategorySpendingSection;
