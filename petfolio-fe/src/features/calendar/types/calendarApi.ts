export interface DailyLedger {
  date: string;
  dailyTotal: number;
}

export interface MonthlyLedgerSummary {
  yearMonth: string;
  monthlyTotalExpense: number;
  days: DailyLedger[];
}

export interface DailyLedgerDetail {
  detailId: number;
  merchantName: string;
  categoryName: string;
  payerName: string;
  amount: number;
  memo: string;
  petNames: string[];
  stickerImageUrl: string;
}
