import React, { useState } from 'react';
import Calendar from '@/features/calendar/components/Calendar';
import type { CalendarEvent } from '@/features/calendar/components/Calendar';

/**
 * 가계부(Ledger) 페이지
 * 상단에 캘린더를 표시하고, 날짜 선택 시 해당 날짜의 거래 내역을 보여줍니다.
 */
export default function LedgerPage() {
  const [selectedDate, setSelectedDate] = useState<string | undefined>();

  // 테스트용 이벤트 데이터 (나중에 API 연동으로 교체)
  const sampleEvents: CalendarEvent[] = [
    { date: '2026-03-03', color: 'var(--color-pet-brown)', label: '사료 구매' },
    { date: '2026-03-05', color: 'var(--color-pet-red)', label: '병원비' },
    { date: '2026-03-10', color: 'var(--color-pet-brown)', label: '간식 구매' },
    { date: '2026-03-10', color: 'var(--color-pet-red)', label: '미용비' },
    { date: '2026-03-17', color: 'var(--color-pet-brown)', label: '장난감 구매' },
    { date: '2026-03-22', color: 'var(--color-pet-red)', label: '예방접종' },
    { date: '2026-03-28', color: 'var(--color-pet-brown)', label: '사료 구매' },
  ];

  const pageStyle: React.CSSProperties = {
    padding: '1em',
  };

  const selectedInfoStyle: React.CSSProperties = {
    marginTop: '1em',
    padding: '0.75em 1em',
    borderRadius: '0.5em',
    backgroundColor: 'var(--color-pet-badge-bg)',
    color: 'var(--color-pet-text-sub)',
    fontSize: '0.875em',
  };

  return (
    <div style={pageStyle}>
      <Calendar
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        events={sampleEvents}
      />
      {selectedDate && (
        <div style={selectedInfoStyle}>
          📌 선택된 날짜: <strong style={{ color: 'var(--color-pet-text)' }}>{selectedDate}</strong>
        </div>
      )}
    </div>
  );
}
