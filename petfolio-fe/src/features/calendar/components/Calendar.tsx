import React, { useState, useCallback } from 'react';
import CalendarHeader from './CalendarHeader';
import CalendarGrid from './CalendarGrid';

// ==========================================
// 1. 타입 정의
// ==========================================

/**
 * 캘린더에 표시할 이벤트(마커) 데이터
 */
export interface CalendarEvent {
    /** 이벤트 날짜 (YYYY-MM-DD 형식) */
    date: string;
    /** 이벤트 색상 (CSS 색상값) */
    color?: string;
    /** 이벤트 라벨 (툴팁 등에 사용) */
    label?: string;
}

/**
 * Calendar 메인 컴포넌트 Props
 */
export interface CalendarProps {
    /** 선택된 날짜 (YYYY-MM-DD 형식) */
    selectedDate?: string;
    /** 날짜 선택 시 콜백 */
    onSelectDate?: (date: string) => void;
    /** 캘린더에 표시할 이벤트 목록 */
    events?: CalendarEvent[];
    /** 추가 인라인 스타일 */
    htmlStyle?: React.CSSProperties;
    /** 추가 className */
    className?: string;
}

// ==========================================
// 2. 유틸 함수
// ==========================================

/**
 * Date 객체를 YYYY-MM-DD 문자열로 변환
 */
export const formatDateToString = (date: Date): string => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};

/**
 * 오늘 날짜를 YYYY-MM-DD 문자열로 반환
 */
export const getTodayString = (): string => {
    return formatDateToString(new Date());
};

// ==========================================
// 3. 메인 Calendar 컴포넌트
// ==========================================

/**
 * Calendar
 *
 * 월별 캘린더의 최상위 컨테이너 컴포넌트입니다.
 * 현재 표시 중인 년/월 상태를 관리하고,
 * CalendarHeader와 CalendarGrid에 데이터를 전달합니다.
 *
 * @example
 * <Calendar
 *   selectedDate="2026-03-17"
 *   onSelectDate={(date) => console.log(date)}
 *   events={[{ date: '2026-03-15', color: '#c0564e' }]}
 * />
 */
const Calendar: React.FC<CalendarProps> = ({
    selectedDate,
    onSelectDate,
    events = [],
    htmlStyle,
    className = '',
}) => {
    // ---- 현재 표시 중인 년/월 상태 ----
    const today = new Date();
    const [currentYear, setCurrentYear] = useState(today.getFullYear());
    const [currentMonth, setCurrentMonth] = useState(today.getMonth()); // 0-indexed

    // ---- 월 이동 핸들러 ----
    const handlePrevMonth = useCallback(() => {
        setCurrentMonth((prev) => {
            if (prev === 0) {
                setCurrentYear((y) => y - 1);
                return 11;
            }
            return prev - 1;
        });
    }, []);

    const handleNextMonth = useCallback(() => {
        setCurrentMonth((prev) => {
            if (prev === 11) {
                setCurrentYear((y) => y + 1);
                return 0;
            }
            return prev + 1;
        });
    }, []);

    const handleToday = useCallback(() => {
        const now = new Date();
        setCurrentYear(now.getFullYear());
        setCurrentMonth(now.getMonth());
    }, []);

    // ---- 스타일 ----
    const containerStyle: React.CSSProperties = {
        display: 'flex',
        flexDirection: 'column',
        width: '100%',
        backgroundColor: 'var(--color-pet-surface)',
        borderRadius: '0.75em',
        border: '1px solid var(--color-pet-border)',
        overflow: 'hidden',
        ...htmlStyle,
    };

    return (
        <div style={containerStyle} className={className}>
            <CalendarHeader
                year={currentYear}
                month={currentMonth}
                onPrevMonth={handlePrevMonth}
                onNextMonth={handleNextMonth}
                onToday={handleToday}
            />
            <CalendarGrid
                year={currentYear}
                month={currentMonth}
                selectedDate={selectedDate}
                onSelectDate={onSelectDate}
                events={events}
            />
        </div>
    );
};

Calendar.displayName = 'Calendar';
export default Calendar;