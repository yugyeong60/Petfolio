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
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '16px 20px 12px',
    }}>
      {/* 왼쪽: 이전 월 */}
      <button
        type="button"
        onClick={onPrevMonth}
        style={{
          background: 'none', border: 'none', fontSize: '1em',
          color: 'var(--color-pet-text-dim)', cursor: 'pointer', padding: '4px 8px',
        }}
        aria-label="이전 달"
      >‹</button>

      {/* 가운데: 월 표시 (터치하면 오늘로) */}
      <div
        onClick={onToday}
        style={{
          textAlign: 'center', cursor: 'pointer',
        }}
      >
        <div style={{
          fontSize: '1.2em', fontWeight: 800, color: 'var(--color-pet-text-dark)',
          letterSpacing: '-0.02em',
        }}>
          {MONTH_NAMES[month]}
        </div>
        <div style={{
          fontSize: '0.68em', color: 'var(--color-pet-text-secondary)', fontWeight: 500,
          marginTop: '1px',
        }}>
          {year}
        </div>
      </div>

      {/* 오른쪽: 다음 월 */}
      <button
        type="button"
        onClick={onNextMonth}
        style={{
          background: 'none', border: 'none', fontSize: '1em',
          color: 'var(--color-pet-text-dim)', cursor: 'pointer', padding: '4px 8px',
        }}
        aria-label="다음 달"
      >›</button>
    </div>
  );
};

CalendarHeader.displayName = 'CalendarHeader';
export default CalendarHeader;
