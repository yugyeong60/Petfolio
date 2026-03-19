export interface PetAllocation {
  petId: number;
  allocatedAmount: number;
}

export interface TransactionClassification {
  categoryId: number;
  amount: number;
  memo: string;
  petAllocations: PetAllocation[];
}

export interface SaveTransactionDetailsRequest {
  classifications: TransactionClassification[];
}

export interface TransactionItem {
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
  content: TransactionItem[];
  hasNext: boolean;
}
