import React, { useState, useCallback, useEffect } from 'react';
import { Calendar } from '@/features/calendar';
import type { CalendarEvent, DaySummary } from '@/features/calendar';
import { getCardList } from '@/features/finance/api/getCardListApi';
import { getTransactions } from '@/features/transaction/api/getTransactionsApi';
import type { TransactionListItem } from '@/features/transaction/types/transaction';
import { CATEGORY_COLORS } from '@/shared/constants/categories';

export default function CalendarPage() {
  const [selectedDate, setSelectedDate] = useState<string | undefined>();
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [daySummaries, setDaySummaries] = useState<Record<string, DaySummary>>({});
  const [dayTransactions, setDayTransactions] = useState<Record<string, TransactionListItem[]>>({});
  const [loading, setLoading] = useState(false);

  const fetchAllTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const cardRes = await getCardList();
      const cards = cardRes.data || [];

      const allTxs: TransactionListItem[] = [];
      for (const card of cards) {
        try {
          const txRes = await getTransactions(card.cardId, 0, 100);
          if (txRes.data?.content) {
            allTxs.push(...txRes.data.content);
          }
        } catch (err) {
          console.error(`[카드 ${card.cardId} 거래 fetch 실패]`, err);
        }
      }

      // Group by date
      const byDate: Record<string, TransactionListItem[]> = {};
      const summaries: Record<string, DaySummary> = {};
      const calEvents: CalendarEvent[] = [];

      for (const tx of allTxs) {
        const date = tx.transactionDate.slice(0, 10);
        if (!byDate[date]) byDate[date] = [];
        byDate[date].push(tx);
      }

      for (const [date, txs] of Object.entries(byDate)) {
        const totalAmount = txs.reduce((sum, t) => sum + t.amount, 0);
        summaries[date] = { totalAmount };

        // One event dot per unique category
        const categories = [...new Set(txs.map(t => t.categoryName))];
        for (const cat of categories) {
          calEvents.push({
            date,
            color: CATEGORY_COLORS[cat] || '#888',
            label: cat,
          });
        }
      }

      setDayTransactions(byDate);
      setDaySummaries(summaries);
      setEvents(calEvents);
    } catch (err) {
      console.error('[거래 데이터 fetch 실패]', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllTransactions();
  }, [fetchAllTransactions]);

  const handleMonthChange = useCallback(() => {
    fetchAllTransactions();
  }, [fetchAllTransactions]);

  const selectedTxs = selectedDate ? (dayTransactions[selectedDate] || []) : [];

  return (
    <div className="p-6 max-w-[480px] mx-auto">
      <h1 className="text-[1.25em] font-bold text-[var(--color-pet-text)] mb-4">📅 캘린더</h1>

      <Calendar
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        events={events}
        daySummaries={daySummaries}
        onMonthChange={handleMonthChange}
      />

      {loading && (
        <div className="mt-4 text-center text-sm text-[var(--color-pet-text-muted)]">
          거래 내역을 불러오는 중...
        </div>
      )}

      {selectedDate && selectedTxs.length > 0 && (
        <div className="mt-4 bg-[var(--color-pet-surface)] rounded-[16px] border border-[var(--color-pet-border)] overflow-hidden">
          <div className="px-4 py-3 border-b border-[var(--color-pet-border)] flex justify-between items-center">
            <span className="text-[0.85em] font-bold text-[var(--color-pet-text)]">
              {selectedDate.replace(/(\d{4})-(\d{2})-(\d{2})/, '$1년 $2월 $3일')}
            </span>
            <span className="text-[0.75em] font-bold text-[#FF3B30]">
              -{selectedTxs.reduce((s, t) => s + t.amount, 0).toLocaleString()}원
            </span>
          </div>
          {selectedTxs.map((tx) => {
            const catColor = CATEGORY_COLORS[tx.categoryName] || '#888';
            const timeStr = new Date(tx.transactionDate).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
            return (
              <div key={tx.transactionId}
                className="px-4 py-3 flex justify-between items-center border-b border-[var(--color-pet-border)]/30 last:border-b-0"
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-[8px] flex items-center justify-center text-[0.85em] text-white font-bold"
                    style={{ background: catColor }}
                  >
                    {tx.categoryName.slice(0, 1)}
                  </div>
                  <div>
                    <div className="text-[0.82em] font-semibold text-[var(--color-pet-text)]">
                      {tx.merchantName}
                    </div>
                    <div className="text-[0.65em] mt-px text-[var(--color-pet-text-secondary)]">
                      {tx.categoryName} · {timeStr}
                      {tx.isPetExpense && <span className="ml-1">🐾</span>}
                    </div>
                  </div>
                </div>
                <div className="text-[0.85em] font-bold text-[var(--color-pet-text)]">
                  -{tx.amount.toLocaleString()}원
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedDate && selectedTxs.length === 0 && !loading && (
        <div className="mt-4 px-4 py-6 text-center rounded-[16px] bg-[var(--color-pet-surface)] border border-[var(--color-pet-border)]">
          <div className="text-[1.5em] mb-2">📭</div>
          <div className="text-sm text-[var(--color-pet-text-muted)]">이 날은 거래 내역이 없어요</div>
        </div>
      )}
    </div>
  );
}
