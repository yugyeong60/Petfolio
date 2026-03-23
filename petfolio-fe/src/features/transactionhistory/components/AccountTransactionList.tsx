import React from 'react';
import { CATEGORY_COLORS } from '@/shared/constants/categories';
import type { TransactionListItem } from '@/features/transaction/types/transaction';
import { updatePetExpense } from '@/features/transaction/api/updatePetExpenseApi';

interface AccountTransactionListProps {
  card: { bankName: string; cardName: string; cardNumber: string; balance: number; interestRate: string };
  txByDate: Record<string, (TransactionListItem & { dateStr: string; timeStr: string })[]>;
  onBack: () => void;
  onTxClick: (tx: TransactionListItem & { dateStr: string; timeStr: string }) => void;
  onRefresh: () => void;
}

export const AccountTransactionList: React.FC<AccountTransactionListProps> = ({
  card, txByDate, onBack, onTxClick, onRefresh,
}) => {
  return (
    <div className="max-w-[500px] mx-auto">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={onBack}
          className="bg-transparent border-none text-[1.2em] cursor-pointer">←</button>
        <span className="text-[1.05em] font-extrabold text-[var(--color-pet-text-dark)]">
          {card.cardName.replace(' 체크카드', '')}
        </span>
      </div>

      <div className="bg-white rounded-2xl p-5 mb-3">
        <div>
          <div className="text-[0.72em] text-[#007AFF] font-medium">{card.bankName} {card.cardNumber}</div>
          <div className="text-[1.8em] font-extrabold text-[var(--color-pet-text-dark)] mt-1">{card.balance.toLocaleString()}원</div>
          <div className="text-[0.72em] text-[var(--color-pet-text-secondary)] mt-0.5">{card.interestRate}</div>
        </div>
      </div>

      {Object.entries(txByDate)
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([date, txs]) => {
          const dateObj = new Date(date + 'T00:00:00');
          const dateLabel = `${dateObj.getMonth() + 1}월 ${dateObj.getDate()}일`;
          const dayTotal = txs.reduce((s, t) => s + t.amount, 0);
          return (
            <div key={date} className="mb-3.5">
              <div className="flex justify-between items-center px-3.5 py-2.5 bg-[var(--color-pet-bg-light)] rounded-t-[14px]">
                <span className="text-[0.82em] font-bold text-[var(--color-pet-text-dark)]">{dateLabel}</span>
                <span className="text-[0.78em] font-bold text-[#FF3B30]">-{dayTotal.toLocaleString()}원</span>
              </div>

              {txs.map((tx, idx) => {
                const catColor = CATEGORY_COLORS[tx.categoryName] || '#888';
                const isLast = idx === txs.length - 1;

                return (
                  <div key={tx.transactionId}
                    className="px-3.5 py-3 cursor-pointer transition-colors"
                    style={{
                      background: tx.isPetExpense && !tx.isClassified
                        ? 'linear-gradient(135deg, #e8f5e9, #f1f8e9)'
                        : tx.isClassified ? '#f5f5f5' : '#fff',
                      borderBottom: !isLast ? '1px solid #f0f0f2' : 'none',
                      borderLeft: tx.isPetExpense
                        ? '3px solid #4CAF50'
                        : tx.isClassified ? '3px solid #bdbdbd' : '3px solid #FFB74D',
                      borderRadius: isLast ? '0 0 14px 14px' : 0,
                    }}
                    onClick={() => onTxClick(tx)}>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-9 h-9 rounded-[10px] flex items-center justify-center text-[1em] font-bold"
                          style={{
                            background: tx.isClassified && !tx.isPetExpense ? '#e0e0e0' : catColor,
                            color: tx.isClassified && !tx.isPetExpense ? '#757575' : '#fff',
                          }}>
                          {tx.categoryName.slice(0, 1)}
                        </div>
                        <div>
                          <div className={`text-[0.82em] font-semibold ${tx.isClassified && !tx.isPetExpense ? 'text-[#9e9e9e]' : 'text-[var(--color-pet-text-dark)]'}`}>
                            {tx.merchantName}
                          </div>
                          <div className="text-[0.65em] mt-px text-[var(--color-pet-text-secondary)]">
                            {tx.categoryName} · {tx.timeStr}
                            {tx.isPetExpense && <span className="ml-1">🐾</span>}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {tx.isPetExpense && (
                          <button
                            className="flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-[#E8F5E9] text-[#2E7D32] text-[0.55em] font-bold border-none cursor-pointer hover:bg-[#C8E6C9] transition-colors"
                            onClick={async (e) => {
                              e.stopPropagation();
                              try {
                                await updatePetExpense(tx.transactionId, { isPetExpense: false });
                                onRefresh();
                              } catch (err) {
                                console.error('[반려동물 지출 해제 실패]', err);
                              }
                            }}>
                            🐾 AI분류
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                              <path d="M18 6L6 18M6 6l12 12" />
                            </svg>
                          </button>
                        )}
                        <div className={`text-[0.85em] font-bold ${tx.isClassified && !tx.isPetExpense ? 'text-[#9e9e9e]' : 'text-[var(--color-pet-text-dark)]'}`}>
                          -{tx.amount.toLocaleString()}원
                        </div>
                        {!tx.isPetExpense && tx.isClassified && (
                          <span className="text-[0.55em] px-1.5 py-0.5 rounded-full bg-[#f5f5f5] text-[#9e9e9e] font-bold border border-[#e0e0e0]">분류됨</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
    </div>
  );
};

export default AccountTransactionList;
