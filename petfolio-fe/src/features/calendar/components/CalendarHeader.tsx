import React from 'react';

// ==========================================
// 1. 타입 정의
// ==========================================

export interface CalendarHeaderProps {
  /** 표시할 년도 */
  year: number;
  /** 표시할 월 (0-indexed: 0 = 1월) */
  month: number;
  /** 이전 월 이동 */
  onPrevMonth: () => void;
  /** 다음 월 이동 */
  onNextMonth: () => void;
  /** 오늘로 이동 */
  onToday?: () => void;
}

// ==========================================
// 2. 상수
// ==========================================

const MONTH_NAMES = [
  '1월', '2월', '3월', '4월', '5월', '6월',
  '7월', '8월', '9월', '10월', '11월', '12월',
];

// ==========================================
// 3. CalendarHeader 컴포넌트
// ==========================================

/**
 * CalendarHeader
 *
 * 캘린더 상단 네비게이션 영역
 * ◀ 2026년 3월 ▶ 형태로 월 이동을 제공합니다.
 */
const CalendarHeader: React.FC<CalendarHeaderProps> = ({
  year,
  month,
  onPrevMonth,
  onNextMonth,
  onToday,
}) => {
  // ---- 스타일 ----
  const containerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '1em 1.25em',
    borderBottom: '1px solid var(--color-pet-border)',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '1.1em',
    fontWeight: 700,
    color: 'var(--color-pet-text)',
    letterSpacing: '-0.02em',
  };

  const navGroupStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25em',
  };

  const arrowBtnStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '2em',
    height: '2em',
    border: 'none',
    borderRadius: '0.5em',
    background: 'transparent',
    color: 'var(--color-pet-text-sub)',
    fontSize: '1em',
    cursor: 'pointer',
    transition: 'background 0.15s ease',
  };

  const todayBtnStyle: React.CSSProperties = {
    padding: '0.25em 0.75em',
    border: '1px solid var(--color-pet-border)',
    borderRadius: '0.5em',
    background: 'transparent',
    color: 'var(--color-pet-brown)',
    fontSize: '0.8em',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background 0.15s ease',
    marginLeft: '0.5em',
  };

  return (
    <div style={containerStyle}>
      {/* 좌측: 년/월 타이틀 */}
      <span style={titleStyle}>
        {year}년 {MONTH_NAMES[month]}
      </span>

      {/* 우측: 네비게이션 버튼 */}
      <div style={navGroupStyle}>
        <button
          type="button"
          style={arrowBtnStyle}
          onClick={onPrevMonth}
          aria-label="이전 달"
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--color-pet-badge-bg)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
          }}
        >
          ◀
        </button>
        <button
          type="button"
          style={arrowBtnStyle}
          onClick={onNextMonth}
          aria-label="다음 달"
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--color-pet-badge-bg)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
          }}
        >
          ▶
        </button>
        {onToday && (
          <button
            type="button"
            style={todayBtnStyle}
            onClick={onToday}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--color-pet-badge-bg)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
            }}
          >
            오늘
          </button>
        )}
      </div>
    </div>
  );
};

CalendarHeader.displayName = 'CalendarHeader';
export default CalendarHeader;
