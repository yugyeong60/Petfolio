// ==========================================
// API 응답 타입 (거래 목록)
// ==========================================
// NOTE: UI용 TransactionItem은 ../types.ts에 별도 정의

export interface TransactionListItem {
  transactionId: number;
  transactionDate: string;
  merchantName: string;
  amount: number;
  categoryId: number;
  categoryName: string;
  isPetExpense: boolean;
  isClassified: boolean;
}

export interface TransactionListResponse {
  content: TransactionListItem[];
  hasNext: boolean;
}

