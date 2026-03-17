/**
 * 개별 거래 내역 데이터 구조
 */
export interface Transaction {
  /** 거래 고유 ID */
  id: string;
  /** 거래 날짜 (ISO 형식 또는 'YYYY-MM-DD 권장) */
  date: string;
  /** 가게/상호명 */
  store: string;
  /** 지출 금액 (양수) */
  amount: number;
  /** 카테고리 레이블 */
  category: string;
  /** 거래 시각 (예: '14:30') */
  time: string;
  /** 반려동물 관련 지출 여부 */
  isPet: boolean;
  /** 관련 반려동물 이름 목록 */
  pets: string[];
}

/**
 * 날짜별 그룹핑된 거래 데이터 구조
 */
export interface TransactionGroup {
  /** 헤더에 표시할 날짜 문자열 (예: '12.01') */
  dateLabel: string;
  /** 해당 날짜의 거래 목록 */
  transactions: Transaction[];
}

/**
 * TransactionHistoryList 컴포넌트 Props
 */
export interface TransactionHistoryListProps {
  /**
   * 거래 목록 데이터.
   * 플랫 배열(Transaction[])을 전달하면 date 기준으로 자동 그룹핑됩니다.
   * 이미 그룹핑된 배열(TransactionGroup[])을 직접 전달할 수도 있습니다.
   */
  data: Transaction[] | TransactionGroup[];

  /** 데이터가 없을 때 보여줄 메시지 (@default '거래 내역이 없습니다') */
  emptyMessage?: string;

  /** 입장 애니메이션 사용 여부 (@default true) */
  animated?: boolean;

  /** 헤더 우측에 렌더링할 필터/액세서리 */
  headerRight?: React.ReactNode;

  /** 거래 행 클릭 시 콜백 */
  onRowClick?: (transaction: Transaction) => void;

  /** 추가 인라인 스타일 */
  htmlStyle?: React.CSSProperties;

  /** 추가 className */
  className?: string;
}

/**
 * DateHeader 컴포넌트 Props
 */
export interface DateHeaderProps {
  /** 헤더에 표시할 날짜 레이블 */
  label: string;
}

/**
 * TransactionRow 컴포넌트 Props
 */
export interface TransactionRowProps {
  /** 표시할 거래 데이터 */
  transaction: Transaction;
  /** 애니메이션 딜레이를 위한 인덱스 */
  index: number;
  /** 입장 애니메이션 사용 여부 */
  animated: boolean;
  /** 행 클릭 시 콜백 */
  onClick?: (transaction: Transaction) => void;
}

/**
 * HistoryHeader 컴포넌트 Props
 */
export interface HistoryHeaderProps {
  /** 헤더 제목 */
  title?: string;
  /** 우측 액세서리 (필터, 버튼 등) */
  right?: React.ReactNode;
}

/**
 * MiniDatePicker 컴포넌트 Props
 */
export interface MiniDatePickerProps {
  /** 선택된 날짜 ('YYYY-MM-DD' 또는 '') */
  value: string;
  /** 날짜 변경 콜백 */
  onChange: (date: string) => void;
  /** 미선택 시 플레이스홀더 */
  placeholder?: string;
}
