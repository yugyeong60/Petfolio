import React, { useState } from 'react';
import { Calendar } from '@/features/calendar';
import type { CalendarEvent } from '@/features/calendar';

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

  return (
    <div className="p-6 max-w-[480px] mx-auto">
      <h1 className="text-[1.25em] font-bold text-[var(--color-pet-text)] mb-4">📅 캘린더</h1>
      <Calendar
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        events={sampleEvents}
      />
      {selectedDate && (
        <div className="mt-4 px-4 py-3 rounded-lg bg-[var(--color-pet-badge-bg)] text-[var(--color-pet-text-sub)] text-sm">
          선택된 날짜: <strong>{selectedDate}</strong>
        </div>
      )}
    </div>
  );
}
