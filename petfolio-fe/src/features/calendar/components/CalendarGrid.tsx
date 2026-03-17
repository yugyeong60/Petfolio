import React, { useMemo } from 'react';
import CalendarDayCell from './CalendarDayCell';
import { formatDateToString, getTodayString } from './Calendar';
import type { CalendarEvent } from './Calendar';

// ==========================================
// 1. 타입 정의
// ==========================================

export interface CalendarGridProps {
  /** 표시할 년도 */
  year: number;
  /** 표시할 월 (0-indexed: 0 = 1월) */
  month: number;
  /** 선택된 날짜 (YYYY-MM-DD) */
  selectedDate?: string;
  /** 날짜 선택 콜백 */
  onSelectDate?: (date: string) => void;
  /** 이벤트 목록 */
  events?: CalendarEvent[];
}

// ==========================================
// 2. 상수
// ==========================================

const DAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];

// ==========================================
// 3. 날짜 생성 유틸
// ==========================================

interface DayCellData {
  day: number;
  dateString: string;
  isCurrentMonth: boolean;
  isSunday: boolean;
  isSaturday: boolean;
}

/**
 * 해당 월의 캘린더 그리드에 표시할 전체 날짜 배열 생성
 * (이전 달 끝부분 + 현재 달 + 다음 달 시작부분)
 */
const generateCalendarDays = (year: number, month: number): DayCellData[] => {
  const days: DayCellData[] = [];

  // 현재 달 1일의 요일 (0=일, 6=토)
  const firstDayOfMonth = new Date(year, month, 1).getDay();

  // 현재 달의 마지막 날
  const lastDateOfMonth = new Date(year, month + 1, 0).getDate();

  // 이전 달의 마지막 날
  const lastDateOfPrevMonth = new Date(year, month, 0).getDate();

  // ---- 이전 달 날짜 채우기 ----
  for (let i = firstDayOfMonth - 1; i >= 0; i--) {
    const day = lastDateOfPrevMonth - i;
    const prevMonth = month === 0 ? 11 : month - 1;
    const prevYear = month === 0 ? year - 1 : year;
    const date = new Date(prevYear, prevMonth, day);
    const dayOfWeek = date.getDay();

    days.push({
      day,
      dateString: formatDateToString(date),
      isCurrentMonth: false,
      isSunday: dayOfWeek === 0,
      isSaturday: dayOfWeek === 6,
    });
  }

  // ---- 현재 달 날짜 ----
  for (let d = 1; d <= lastDateOfMonth; d++) {
    const date = new Date(year, month, d);
    const dayOfWeek = date.getDay();

    days.push({
      day: d,
      dateString: formatDateToString(date),
      isCurrentMonth: true,
      isSunday: dayOfWeek === 0,
      isSaturday: dayOfWeek === 6,
    });
  }

  // ---- 다음 달 날짜 채우기 (6줄 맞추기) ----
  const totalCells = Math.ceil(days.length / 7) * 7;
  const remaining = totalCells - days.length;

  for (let d = 1; d <= remaining; d++) {
    const nextMonth = month === 11 ? 0 : month + 1;
    const nextYear = month === 11 ? year + 1 : year;
    const date = new Date(nextYear, nextMonth, d);
    const dayOfWeek = date.getDay();

    days.push({
      day: d,
      dateString: formatDateToString(date),
      isCurrentMonth: false,
      isSunday: dayOfWeek === 0,
      isSaturday: dayOfWeek === 6,
    });
  }

  return days;
};

// ==========================================
// 4. CalendarGrid 컴포넌트
// ==========================================

/**
 * CalendarGrid
 *
 * 요일 헤더와 날짜 셀을 7열 그리드로 렌더링합니다.
 * 이전/다음 달의 날짜도 흐리게 표시하여 빈 공간을 채웁니다.
 */
const CalendarGrid: React.FC<CalendarGridProps> = ({
  year,
  month,
  selectedDate,
  onSelectDate,
  events = [],
}) => {
  const todayString = getTodayString();
  const days = useMemo(() => generateCalendarDays(year, month), [year, month]);

  // 이벤트를 날짜별로 그룹핑
  const eventsByDate = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {};
    events.forEach((evt) => {
      if (!map[evt.date]) map[evt.date] = [];
      map[evt.date].push(evt);
    });
    return map;
  }, [events]);

  // ---- 스타일 ----
  const gridContainerStyle: React.CSSProperties = {
    padding: '0.5em 0.75em 0.75em',
  };

  const dayLabelRowStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    textAlign: 'center',
    marginBottom: '0.25em',
  };

  const dayLabelStyle = (index: number): React.CSSProperties => ({
    fontSize: '0.75em',
    fontWeight: 600,
    padding: '0.5em 0',
    color:
      index === 0
        ? 'var(--color-pet-red)'
        : index === 6
          ? 'var(--color-pet-brown)'
          : 'var(--color-pet-text-muted)',
  });

  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(7, 1fr)',
    gap: '0.125em',
  };

  const handleSelectDate = (dateString: string) => {
    onSelectDate?.(dateString);
  };

  return (
    <div style={gridContainerStyle}>
      {/* 요일 라벨 */}
      <div style={dayLabelRowStyle}>
        {DAY_LABELS.map((label, idx) => (
          <div key={label} style={dayLabelStyle(idx)}>
            {label}
          </div>
        ))}
      </div>

      {/* 날짜 그리드 */}
      <div style={gridStyle}>
        {days.map((dayData) => (
          <CalendarDayCell
            key={dayData.dateString}
            day={dayData.day}
            dateString={dayData.dateString}
            isToday={dayData.dateString === todayString}
            isSelected={dayData.dateString === selectedDate}
            isCurrentMonth={dayData.isCurrentMonth}
            isSunday={dayData.isSunday}
            isSaturday={dayData.isSaturday}
            events={eventsByDate[dayData.dateString] || []}
            onClick={handleSelectDate}
          />
        ))}
      </div>
    </div>
  );
};

CalendarGrid.displayName = 'CalendarGrid';
export default CalendarGrid;
