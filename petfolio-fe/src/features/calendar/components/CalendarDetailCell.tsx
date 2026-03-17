import React from 'react';
import type { CalendarDetailCellProps } from '../types';

/**
 * CalendarDetailCell
 *
 * CalendarDayCell 내부에 들어가는 내용 영역입니다.
 * 날짜 숫자 아래에 금액, 아이콘, 태그 등을 표시할 때 사용합니다.
 */
const CalendarDetailCell: React.FC<CalendarDetailCellProps> = ({
  children,
  className = '',
}) => {
  return (
    <div className={`w-full flex flex-col items-center gap-0.5 mt-0.5 ${className}`}>
      {children}
    </div>
  );
};

CalendarDetailCell.displayName = 'CalendarDetailCell';
export default CalendarDetailCell;
