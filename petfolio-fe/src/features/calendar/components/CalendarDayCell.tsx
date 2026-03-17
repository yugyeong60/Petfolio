import React from 'react';
import type { CalendarEvent, DaySummary, CalendarDayCellProps } from '../types';

const formatCompactAmount = (amount: number): string => {
  if (amount >= 10000) {
    const man = Math.floor(amount / 10000);
    const rest = amount % 10000;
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
  const getTextColorClass = (): string => {
    if (!isCurrentMonth) return 'text-pet-text-subtle';
    if (isSelected) return 'text-white';
    if (isSunday) return 'text-pet-red';
    if (isSaturday) return 'text-pet-brown';
    return 'text-pet-text';
  };

  const getDayBgClass = (): string => {
    if (isSelected) return 'bg-pet-brown';
    if (isToday) return 'bg-pet-badge-bg';
    return 'bg-transparent';
  };

  return (
    <div
      className={`flex flex-col items-center justify-start py-1.5 cursor-pointer rounded-lg transition-colors duration-150 min-h-12 relative ${!isSelected ? 'hover:bg-pet-badge-bg' : ''} ${className}`}
      onClick={() => onClick(dateString)}
      role="button"
      aria-label={`${dateString} 선택`}
    >
      <div
        className={`flex items-center justify-center w-8 h-8 rounded-full text-sm transition-all duration-150 ${isToday || isSelected ? 'font-bold' : 'font-normal'
          } ${getTextColorClass()} ${getDayBgClass()}`}
      >
        {day}
      </div>

      {/* 스티커 + 금액 (daySummary가 있을 때) */}
      {daySummary && daySummary.totalAmount > 0 && (
        <div className="flex flex-col items-center gap-0.5 mt-0.5">
          {daySummary.stickerSrc && (
            <img
              src={daySummary.stickerSrc}
              alt="카테고리"
              className="w-5 h-5 object-contain"
            />
          )}
          <span className="text-[0.55rem] font-semibold text-pet-text-muted leading-tight">
            {formatCompactAmount(daySummary.totalAmount)}
          </span>
        </div>
      )}
      {children}
    </div>
  );
};

CalendarDayCell.displayName = 'CalendarDayCell';
export default CalendarDayCell;
