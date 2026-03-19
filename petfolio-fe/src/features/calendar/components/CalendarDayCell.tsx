import React from 'react';
import type { CalendarEvent, DaySummary, CalendarDayCellProps } from '../types';

const formatCompactAmount = (amount: number): string => {
  if (amount >= 10000) {
    const man = (amount / 10000).toFixed(1);
    return `${man}만`;
  }
  return new Intl.NumberFormat('ko-KR').format(amount);
};

const CalendarDayCell: React.FC<CalendarDayCellProps> = ({
  day,
  dateString,
  isToday,
  isSelected,
  isCurrentMonth,
  isSunday,
  isSaturday,
  events,
  daySummary,
  onClick,
  children,
  className = '',
}) => {
  const getTextColor = (): string => {
    if (!isCurrentMonth) return '#d1d1d6';
    if (isSelected) return '#fff';
    if (isSunday) return '#FF3B30';
    if (isSaturday) return '#007AFF';
    return 'var(--color-pet-text-dark)';
  };

  const getBackground = (): string => {
    if (isSelected) return 'var(--color-pet-text-dark)';
    if (isToday) return '#f0f0f2';
    return 'transparent';
  };

  return (
    <div
      onClick={() => onClick(dateString)}
      role="button"
      aria-label={`${dateString} 선택`}
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'flex-start', padding: '6px 0',
        cursor: 'pointer', borderRadius: 10,
        transition: 'background 0.1s',
        minHeight: 72,
      }}
      onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = 'var(--color-pet-bg-light)'; }}
      onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = 'transparent'; }}
    >
      {/* 날짜 숫자 */}
      <div style={{
        width: 32, height: 32, borderRadius: isToday || isSelected ? 10 : 16,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: '0.88em', fontWeight: isToday || isSelected ? 700 : 400,
        color: getTextColor(),
        background: getBackground(),
        transition: 'all 0.15s',
      }}>
        {day}
      </div>

      {/* 금액 표시 */}
      {daySummary && daySummary.totalAmount > 0 && (
        <div style={{
          fontSize: '0.52em', fontWeight: 600, marginTop: 3,
          color: 'var(--color-pet-text-secondary)',
          whiteSpace: 'nowrap',
        }}>
          {formatCompactAmount(daySummary.totalAmount)}
        </div>
      )}

      {/* 이벤트 도트 */}
      {events && events.length > 0 && (
        <div style={{
          display: 'flex', gap: 2, marginTop: 3,
        }}>
          {events.slice(0, 3).map((evt, i) => (
            <div key={i} style={{
              width: 4, height: 4, borderRadius: '50%',
              background: evt.color || '#4CD964',
            }} />
          ))}
        </div>
      )}
      {children}
    </div>
  );
};

CalendarDayCell.displayName = 'CalendarDayCell';
export default CalendarDayCell;
