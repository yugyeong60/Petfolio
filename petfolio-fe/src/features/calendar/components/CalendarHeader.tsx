import React from 'react';
import type { CalendarHeaderProps } from '../types';

const MONTH_NAMES = [
  '1월', '2월', '3월', '4월', '5월', '6월',
  '7월', '8월', '9월', '10월', '11월', '12월',
];

const CalendarHeader: React.FC<CalendarHeaderProps> = ({
  year,
  month,
  onPrevMonth,
  onNextMonth,
  onToday,
}) => {
  return (
    <div className="grid grid-cols-3 items-center px-5 py-4 border-b border-pet-border">
      {/* 왼쪽: 오늘 버튼 */}
      <div className="flex justify-start">
        {onToday && (
          <button
            type="button"
            className="px-3 py-1 border border-pet-border rounded-lg bg-transparent text-pet-brown text-sm font-semibold cursor-pointer transition-colors duration-150 hover:bg-pet-badge-bg"
            onClick={onToday}
          >
            오늘
          </button>
        )}
      </div>

      {/* 가운데: ◀ 월 ▶ */}
      <div className="flex items-center justify-center gap-1">
        <button
          type="button"
          className="flex items-center justify-center w-8 h-8 border-none rounded-lg bg-transparent text-pet-text-sub text-base cursor-pointer transition-colors duration-150 hover:bg-pet-badge-bg"
          onClick={onPrevMonth}
          aria-label="이전 달"
        >
          ◀
        </button>
        <span className="text-lg font-bold text-pet-text tracking-tight">
          {year}년 {MONTH_NAMES[month]}
        </span>
        <button
          type="button"
          className="flex items-center justify-center w-8 h-8 border-none rounded-lg bg-transparent text-pet-text-sub text-base cursor-pointer transition-colors duration-150 hover:bg-pet-badge-bg"
          onClick={onNextMonth}
          aria-label="다음 달"
        >
          ▶
        </button>
      </div>

      {/* 오른쪽: 균형용 빈 영역 */}
      <div />
    </div>
  );
};

CalendarHeader.displayName = 'CalendarHeader';
export default CalendarHeader;
