// ─── Calendar Feature Types ───

export interface CalendarEvent {
  date: string;
  color?: string;
  label?: string;
}

export interface CalendarProps {
  selectedDate?: string;
  onSelectDate?: (date: string) => void;
  events?: CalendarEvent[];
  /** 날짜별 소비 요약 (스티커 + 총액) */
  daySummaries?: Record<string, DaySummary>;
  className?: string;
}

export interface DaySummary {
  /** 해당 날짜의 총 소비 금액 */
  totalAmount: number;
  /** 가장 높은 비율의 카테고리 스티커 이미지 경로 */
  stickerSrc?: string;
}

export interface CalendarDayCellProps {
  day: number;
  dateString: string;
  isToday: boolean;
  isSelected: boolean;
  isCurrentMonth: boolean;
  isSunday: boolean;
  isSaturday: boolean;
  events: CalendarEvent[];
  /** 해당 날짜의 소비 요약 (스티커 + 총액) */
  daySummary?: DaySummary;
  onClick: (dateString: string) => void;
  children?: React.ReactNode;
  className?: string;
}

export interface CalendarDetailCellProps {
  /** children으로 내부 내용을 자유롭게 구성 */
  children?: React.ReactNode;
  /** 추가 className */
  className?: string;
}

export interface CalendarGridProps {
  year: number;
  month: number;
  selectedDate?: string;
  onSelectDate?: (date: string) => void;
  events?: CalendarEvent[];
  /** 날짜별 소비 요약 (스티커 + 총액) */
  daySummaries?: Record<string, DaySummary>;
}

export interface CalendarHeaderProps {
  year: number;
  month: number;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onToday?: () => void;
}
