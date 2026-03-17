import React from 'react';
import type { CalendarEvent } from './Calendar';

// ==========================================
// 1. 타입 정의
// ==========================================

export interface CalendarDayCellProps {
  /** 날짜 (1~31) */
  day: number;
  /** 전체 날짜 문자열 (YYYY-MM-DD) */
  dateString: string;
  /** 오늘 여부 */
  isToday: boolean;
  /** 선택 여부 */
  isSelected: boolean;
  /** 현재 월 소속 여부 (false면 이전/다음 달 날짜) */
  isCurrentMonth: boolean;
  /** 일요일 여부 */
  isSunday: boolean;
  /** 토요일 여부 */
  isSaturday: boolean;
  /** 해당 날짜의 이벤트 목록 */
  events: CalendarEvent[];
  /** 클릭 핸들러 */
  onClick: (dateString: string) => void;
}

// ==========================================
// 2. CalendarDayCell 컴포넌트
// ==========================================

/**
 * CalendarDayCell
 *
 * 캘린더 그리드 내 하루를 나타내는 셀입니다.
 * 오늘/선택 상태에 따라 시각적 피드백을 제공하고,
 * 이벤트 도트를 표시합니다.
 */
const CalendarDayCell: React.FC<CalendarDayCellProps> = ({
  day,
  dateString,
  isToday,
  isSelected,
  isCurrentMonth,
  isSunday,
  isSaturday,
  events,
  onClick,
}) => {
  // ---- 텍스트 색상 결정 ----
  const getTextColor = (): string => {
    if (!isCurrentMonth) return 'var(--color-pet-text-subtle)';
    if (isSelected) return '#FFFFFF';
    if (isSunday) return 'var(--color-pet-red)';
    if (isSaturday) return 'var(--color-pet-brown)';
    return 'var(--color-pet-text)';
  };

  // ---- 스타일 ----
  const cellStyle: React.CSSProperties = {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'flex-start',
    padding: '0.4em 0',
    cursor: 'pointer',
    borderRadius: '0.5em',
    transition: 'background 0.15s ease',
    minHeight: '3em',
    position: 'relative',
  };

  const dayNumberStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '2em',
    height: '2em',
    borderRadius: '50%',
    fontSize: '0.875em',
    fontWeight: isToday || isSelected ? 700 : 400,
    color: getTextColor(),
    backgroundColor: isSelected
      ? 'var(--color-pet-brown)'
      : isToday
        ? 'var(--color-pet-badge-bg)'
        : 'transparent',
    transition: 'all 0.15s ease',
  };

  const dotContainerStyle: React.CSSProperties = {
    display: 'flex',
    gap: '0.2em',
    marginTop: '0.15em',
  };

  const dotStyle = (color?: string): React.CSSProperties => ({
    width: '0.3em',
    height: '0.3em',
    borderRadius: '50%',
    backgroundColor: color || 'var(--color-pet-brown)',
  });

  return (
    <div
      style={cellStyle}
      onClick={() => onClick(dateString)}
      role="button"
      aria-label={`${dateString} 선택`}
      onMouseEnter={(e) => {
        if (!isSelected) {
          e.currentTarget.style.background = 'var(--color-pet-badge-bg)';
        }
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'transparent';
      }}
    >
      <div style={dayNumberStyle}>{day}</div>

      {/* 이벤트 도트 (최대 3개 표시) */}
      {events.length > 0 && (
        <div style={dotContainerStyle}>
          {events.slice(0, 3).map((evt, idx) => (
            <div key={idx} style={dotStyle(evt.color)} />
          ))}
        </div>
      )}
    </div>
  );
};

CalendarDayCell.displayName = 'CalendarDayCell';
export default CalendarDayCell;
