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
