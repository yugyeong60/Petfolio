// ==========================================
// Transaction Feature Types
// ==========================================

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

export interface TransactionHeaderProps {
  /** 현재 표시 날짜 (YYYY-MM-DD) */
  currentDate: string;
  /** 이전 날 이동 */
  onPrevDay: () => void;
  /** 다음 날 이동 */
  onNextDay: () => void;
  /** 캘린더로 복귀 */
  onClose: () => void;
  /** 거래 추가 콜백 */
  onAdd?: () => void;
}

export interface RatioItem {
  label: string;
  amount: number;
  color: string;
}

export interface TransactionRatioBarProps {
  items: RatioItem[];
  totalAmount?: number;
  /** 라벨을 표시할 상위 카테고리 수 (기본: 3) */
  topN?: number;
  className?: string;
}

export interface TransactionProps {
  /** 선택된 날짜 (YYYY-MM-DD) */
  dateString?: string;
  /** 전체 거래 데이터 (날짜별) */
  transactionsByDate: Record<string, TransactionItem[]>;
  /** 카테고리별 색상 맵 */
  categoryColors: Record<string, string>;
  /** 카테고리별 스티커/아이콘 맵 */
  categoryIcons?: Record<string, string>;
  /** 닫기(캘린더로 복귀) 콜백 */
  onClose: () => void;
  /** 거래 추가 콜백 */
  onAdd?: () => void;
  /** 거래 수정 콜백 */
  onEdit?: (tx: TransactionItem) => void;
  /** 거래 삭제 콜백 */
  onDelete?: (txId: string) => void;
  /** 추가 className */
  className?: string;
}

export interface TransactionEditFormProps {
  transaction: TransactionItem;
  categoryOptions: string[];
  petList: string[];
  onSave: (updated: TransactionItem) => void;
  onCancel: () => void;
}

export interface TransactionAddFormProps {
  /** 날짜 (yyyy-MM-dd) */
  dateString: string;
  categoryOptions: string[];
  petList: string[];
  /** 초기 금액 (첫 품목에 자동 입력) */
  initialAmount?: number;
  /** 내장 헤더(돌아가기 + 금액 표시) 숨기기 */
  hideHeader?: boolean;
  onSave: (data: {
    category: string;
    pets: string[];
    amount: number;
    items: { what: string; whom: string[]; amount: number }[];
  }) => void;
  onCancel: () => void;
}

export interface TransactionFormProps {
  mode: 'add' | 'edit';
  /** edit 모드 시 필수 */
  transaction?: TransactionItem;
  /** add 모드 시 사용 */
  dateString?: string;
  categoryOptions: string[];
  petList: string[];
  onSave: (data: TransactionItem) => void;
  onCancel: () => void;
}

/** 서브 아이템 (EditForm / AddForm 공통) */
export interface SubItem {
  id: string;
  what: string;
  whom: string[];
  amount: number;
}
