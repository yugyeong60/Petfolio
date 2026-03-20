export interface TransactionItem {
  id: string;
  store: string;
  amount: number;
  category: string;
  time: string;
  isPet: boolean;
  pets: string[];
  recordedBy?: string;
  categoryColor?: string;
  iconSrc?: string;
}

export interface TransactionListProps {
  transactions: TransactionItem[];
  categoryIcons?: Record<string, string>;
  onEdit?: (tx: TransactionItem) => void;
  onDelete?: (txId: string) => void;
  className?: string;
}

export interface TransactionHeaderProps

export interface RatioItem {
  label: string;
  amount: number;
  color: string;
}

export interface TransactionRatioBarProps {
  items: RatioItem[];
  totalAmount?: number;

  topN?: number;
  className?: string;
}

export interface TransactionProps

export interface TransactionEditFormProps {
  transaction: TransactionItem;
  categoryOptions: string[];
  petList: string[];
  onSave: (updated: TransactionItem) => void;
  onCancel: () => void;
}

export interface TransactionAddFormProps [];
  }) => void;
  onCancel: () => void;
}

export interface TransactionFormProps {
  mode: 'add' | 'edit';

  transaction?: TransactionItem;

  dateString?: string;
  categoryOptions: string[];
  petList: string[];
  onSave: (data: TransactionItem) => void;
  onCancel: () => void;
}

export interface SubItem {
  id: string;
  what: string;
  whom: string[];
  amount: number;
}
