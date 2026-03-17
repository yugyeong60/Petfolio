import React, { useState } from 'react';
import Calendar from '@/features/calendar/components/Calendar';
import type { CalendarEvent } from '@/features/calendar/components/Calendar';

/**
 * 캘린더 페이지
 */
export default function CalendarPage() {
  const [selectedDate, setSelectedDate] = useState<string | undefined>();

  // 테스트용 이벤트 데이터
  const sampleEvents: CalendarEvent[] = [
    { date: '2026-03-05', color: 'var(--color-pet-brown)', label: '병원 방문' },
    { date: '2026-03-10', color: 'var(--color-pet-red)', label: '예방접종' },
    { date: '2026-03-10', color: 'var(--color-pet-brown)', label: '사료 구매' },
    { date: '2026-03-17', color: 'var(--color-pet-brown)', label: '미용 예약' },
    { date: '2026-03-22', color: 'var(--color-pet-red)', label: '건강검진' },
  ];

  const pageStyle: React.CSSProperties = {
    padding: '1.5em',
    maxWidth: '480px',
    margin: '0 auto',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '1.25em',
    fontWeight: 700,
    color: 'var(--color-pet-text)',
    marginBottom: '1em',
  };

  const infoStyle: React.CSSProperties = {
    marginTop: '1em',
    padding: '0.75em 1em',
    borderRadius: '0.5em',
    backgroundColor: 'var(--color-pet-badge-bg)',
    color: 'var(--color-pet-text-sub)',
    fontSize: '0.875em',
  };

  return (
    <div style={pageStyle}>
      <h1 style={titleStyle}>📅 캘린더</h1>
      <Calendar
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        events={sampleEvents}
      />
      {selectedDate && (
        <div style={infoStyle}>
          선택된 날짜: <strong>{selectedDate}</strong>
        </div>
      )}
    </div>
  );
}
