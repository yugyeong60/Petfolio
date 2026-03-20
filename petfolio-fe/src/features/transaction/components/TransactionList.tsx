import React, { useState } from 'react';
import { Badge } from '@/shared/components/common';
import type { TransactionItem, TransactionListProps } from '../types';

const formatAmount = (amount: number): string =>
  `-${new Intl.NumberFormat('ko-KR').format(amount)}원`;

const buildDescription = (tx: TransactionItem): React.ReactNode => {
  const whoBadge = (
    <Badge color="green" size="xsmall">{tx.recordedBy || '누군가'}</Badge>
  );
  const petBadges = tx.isPet && tx.pets.length > 0
    ? tx.pets.map((pet) => <Badge key={pet} color="blue" size="xsmall">{pet}</Badge>)
    : null;
  const catBadge = (
    <Badge color="grey" size="xsmall">{tx.category}</Badge>
  );

  if (petBadges) {
    // 한글 마지막 글자에 받침(종성)이 있으면 '을', 없으면 '를'
    const getEulReul = (str: string): string => {
      const lastChar = str.charAt(str.length - 1);
      const code = lastChar.charCodeAt(0);
      if (code < 0xAC00 || code > 0xD7A3) return '를';
      return (code - 0xAC00) % 28 !== 0 ? '을' : '를';
    };

    const suffix = getEulReul(tx.category);

    // 병원 같은 장소형 카테고리는 별도 처리
    const placeCategories = ['병원', '병원/의료'];
    if (placeCategories.includes(tx.category)) {
      return <>{whoBadge}가 {petBadges}{getEulReul(tx.pets[tx.pets.length - 1] || '')} {catBadge}에 데려갔어요</>;
    }

    return <>{whoBadge}가 {petBadges}에게 {catBadge}{suffix} 사줬어요</>;
  }
};

const TransactionList: React.FC<TransactionListProps> = ({
  transactions,
  categoryIcons = {},
  onEdit,
  onDelete,
  className = '',
}) => {
  const [activeId, setActiveId] = useState<string | null>(null);

  if (transactions.length === 0) {
    return (
      <div className="py-8 text-center">
        <p className="text-sm text-pet-text-muted">거래 내역이 없습니다.</p>
      </div>
    );
  }

  return (
    <div className={`flex flex-col ${className}`}>
      {transactions.map((tx, index) => {
        const iconUrl = tx.iconSrc || categoryIcons[tx.category] || null;
        const isActive = activeId === tx.id;

        return (
          <div key={tx.id}>
            {!isActive ? (
              // ==========================================

              // 기본 블록: 거래 정보

              // ==========================================
              <div
                className="flex items-center gap-3 py-3 px-1 rounded-lg transition-colors duration-150 hover:bg-pet-badge-bg/50 cursor-pointer"
                onClick={() => (onEdit || onDelete) && setActiveId(tx.id)}
              >
                <div className="flex items-center gap-2 shrink-0">
                  <div
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: tx.categoryColor || '#8B7355' }}
                  />
                  <div className="w-10 h-10 flex items-center justify-center shrink-0">
                    {iconUrl ? (
                      <img src={iconUrl} alt={tx.category} className="w-10 h-10 object-contain" />
                    ) : (
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-pet-grid text-pet-text-muted text-sm font-bold">
                        {tx.category.charAt(0)}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-pet-text truncate">{tx.store}</p>
                  <div className="flex items-center gap-0.5 mt-1 flex-wrap text-xs text-pet-text-muted">
                    {buildDescription(tx)}
                  </div>
                </div>

                <span className="text-sm font-semibold text-pet-text shrink-0 whitespace-nowrap">
                  {formatAmount(tx.amount)}
                </span>
              </div>
            ) : (
              // ==========================================

              // 액션 블록: 수정 / 삭제 / 취소

              // ==========================================
              <div className="flex items-center gap-2 py-3 px-1 rounded-lg bg-pet-badge-bg transition-all duration-200">
                {onEdit && (
                  <button
                    type="button"
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-pet-surface border border-pet-border text-sm font-medium text-pet-text cursor-pointer hover:bg-pet-grid transition-colors"
                    onClick={() => {
                      onEdit(tx);
                      setActiveId(null);
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-pet-brown">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                    </svg>
                    수정
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg bg-pet-surface border border-pet-red/20 text-sm font-medium text-pet-red cursor-pointer hover:bg-pet-red/5 transition-colors"
                    onClick={() => {
                      onDelete(tx.id);
                      setActiveId(null);
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                    삭제
                  </button>
                )}
                <button
                  type="button"
                  className="px-3 py-2.5 rounded-lg bg-pet-surface border border-pet-border text-sm font-medium text-pet-text-muted cursor-pointer hover:bg-pet-grid transition-colors"
                  onClick={() => setActiveId(null)}
                >
                  ✕
                </button>
              </div>
            )}

            {index < transactions.length - 1 && (
              <div className="h-px bg-pet-border ml-16" />
            )}
          </div>
        );
      })}
    </div>
  );
};

TransactionList.displayName = 'TransactionList';
export default TransactionList;
