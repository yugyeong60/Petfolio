import type { RankingEntry } from '@/features/finance';

export interface DashboardData {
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
