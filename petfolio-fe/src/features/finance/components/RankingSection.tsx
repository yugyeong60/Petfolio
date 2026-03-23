import React from 'react';
import Card from '@/shared/components/common/Card';
import { RankingPodium } from '@/features/finance';
import type { RankingEntry } from '@/features/finance';

/** 랭킹 섹션 */
export const RankingSection = ({ ranking }: { ranking: RankingEntry[] }) => (
  <Card elevation="low" radius="large" withBorder padding="medium">
    <RankingPodium entries={ranking} />
  </Card>
);

export default RankingSection;
