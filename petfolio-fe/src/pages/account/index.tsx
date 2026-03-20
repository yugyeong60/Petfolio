import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence, type PanInfo } from 'framer-motion';
import PetLedgerInbox, { type Transaction as InboxTx, type Entry } from '@/shared/components/PetLedgerInbox';
import { Transaction, TransactionFormRouter as TransactionForm, TransactionAddForm } from '@/features/transaction';
import type { TransactionItem } from '@/features/transaction';
import { CATEGORY_COLORS, CATEGORY_STICKERS, CATEGORY_LIST, PET_LIST } from '@/shared/constants/categories';

// ==========================================


// 거래내역 — PetLedgerInbox + Transaction 상세 통합


// ==========================================

interface CardInfo {
  id: string;
  bankName: string;
  cardName: string;
  cardNumber: string;
  validThru: string;
  gradient: string;
  balance: number;
  interestRate: string;
  bankType: string;
  monthlyTxCount: number;
}



const PET_CATEGORIES = new Set(['사료', '간식', '병원', '미용', '용품', '펫시터', '장난감']);

// ==========================================


// MSW API에서 거래내역 fetch


// ==========================================
async function fetchTransactionsFromApi(cardId: string): Promise<InboxTx[]> {
  try {
    const numericId = cardId.replace('card-', '');
    const base = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
    const res = await fetch(`${base}/api/v1/transactions/${numericId}/transactions`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    const content = json.data?.content || [];
    return content.map((tx: any) => {
      const dateStr = tx.transactionDate?.split('T')[0] || '';
      const timeStr = tx.transactionDate?.split('T')[1]?.substring(0, 5) || '';
      return {
        id: String(tx.transactionId),
        title: tx.merchantName,
        amount: -tx.amount,
        date: dateStr,
        time: timeStr,
        isPetAI: tx.isPetExpense ?? false,
        isRejected: false,
        entries: [],
        aiSuggestions: tx.isPetExpense
          ? [{ id: `ai-${tx.transactionId}`, category: tx.categoryName, petName: '초코', amount: tx.amount }]
          : undefined,
      };
    });
  } catch (err) {
    console.error('[거래내역 fetch 실패]', err);
    return [];
  }
}

type View = 'cards' | 'list' | 'detail' | 'add' | 'edit' | 'addCard';

/* INITIAL_CARDS removed — cards are fetched from MSW /api/v1/cards */

/* 카드 색상 프리셋 */
const CARD_GRADIENTS = [
  'linear-gradient(135deg, #4A90D9 0%, #357ABD 50%, #2868A8 100%)',
  'linear-gradient(135deg, #FEE500 0%, #E5C800 50%, #CCB200 100%)',
  'linear-gradient(135deg, #34C759 0%, #28A745 50%, #1E8C3A 100%)',
  'linear-gradient(135deg, #FF6B6B 0%, #E55555 50%, #CC4444 100%)',
  'linear-gradient(135deg, #8E44AD 0%, #7D3C98 50%, #6C3483 100%)',
  'linear-gradient(135deg, #2C3E50 0%, #34495E 50%, #1C2833 100%)',
];

/* shake 애니메이션 CSS (인라인 style 태그) */
const shakeCSS = `
@keyframes cardShake {
  0%, 100% { transform: rotate(0deg); }
  10% { transform: rotate(-1.5deg); }
  30% { transform: rotate(1.5deg); }
  50% { transform: rotate(-1deg); }
  70% { transform: rotate(1deg); }
  90% { transform: rotate(-0.5deg); }
}
`;

/* 카드 추가 폼 공통 input className */
const cardInputCls = "w-full px-3.5 py-3 rounded-xl border border-[var(--color-pet-border)] text-[0.88em] bg-[var(--color-pet-bg)] font-[inherit] outline-none box-border";

export default function AccountPage() {
  const router = useRouter();
  const [view, setView] = useState<View>('cards');
  const [cards, setCards] = useState<CardInfo[]>([]);
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const dirRef = useRef(1); // 1 = next(오른쪽에서 진입), -1 = prev(왼쪽에서 진입)
  const [inboxTxs, setInboxTxs] = useState<InboxTx[]>([]);

  /* MSW에서 카드 목록 fetch */
  useEffect(() => {
    const base = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
    fetch(`${base}/api/v1/cards`)
      .then(res => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then(json => {
        const list: CardInfo[] = (json.data || []).map((c: any, idx: number) => ({
          id: `card-${c.cardId}`,
          bankName: c.cardCompany,
          cardName: c.cardName,
          cardNumber: c.maskedCardNo,
          validThru: c.validThru,
          gradient: CARD_GRADIENTS[idx % CARD_GRADIENTS.length],
          balance: c.balance ?? 0,
          interestRate: '연 0.0%',
          bankType: c.cardCompany,
          monthlyTxCount: c.monthlyTxCount ?? 0,
        }));
        setCards(list);
        if (list.length > 0) {
          fetchTransactionsFromApi(list[0].id).then(txs => setInboxTxs(txs));
        }
      })
      .catch((err) => console.error('[카드 fetch 실패]', err));
  }, []);
  const [selectedDate, setSelectedDate] = useState<string | undefined>();
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);
  const [editingTx, setEditingTx] = useState<TransactionItem | null>(null);
  const [aiStates, setAiStates] = useState<Record<string, 'confirmed' | 'rejected'>>({});
  const [addFormAmount, setAddFormAmount] = useState(0);

  /* 카드 관리 상태 */
  const [deleteMode, setDeleteMode] = useState(false);
  const [newCard, setNewCard] = useState({ bankName: '', cardName: '', cardNumber: '', validThru: '' });

  const isAddSlot = currentCardIdx >= cards.length;
  const card = isAddSlot ? null : cards[currentCardIdx];
  const txByDate: Record<string, TransactionItem[]> = {};
  for (const tx of inboxTxs) {
    const d = tx.date;
    if (!d) continue;
    if (!txByDate[d]) txByDate[d] = [];
    const cat = tx.aiSuggestions?.[0]?.category || '기타';
    txByDate[d].push({
      id: tx.id,
      store: tx.title,
      amount: Math.abs(tx.amount),
      category: cat,
      time: tx.time || '',
      isPet: tx.isPetAI ?? false,
      pets: tx.isPetAI ? ['초코'] : [],
      categoryColor: CATEGORY_COLORS[cat] || '#888',
    });
  }
  const totalSlots = cards.length + 1; // cards + add slot

  const handleDeleteCard = (idx: number) => {
    const updated = cards.filter((_, i) => i !== idx);
    setCards(updated);
    if (currentCardIdx >= updated.length) setCurrentCardIdx(Math.max(0, updated.length - 1));
    if (updated.length === 0) setDeleteMode(false);
  };

  const handleAddCard = async () => {
    if (!newCard.bankName.trim() || !newCard.cardNumber.trim()) return;
    try {
      const base = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
      const res = await fetch(`${base}/api/v1/cards`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cardNo: newCard.cardNumber.trim(),
          cvc: '000',
          bankName: newCard.bankName.trim(),
          cardName: newCard.cardName.trim() || `${newCard.bankName.trim()} 카드`,
          validThru: newCard.validThru.trim() || '12/30',
        }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      const c = json.data;
      const gradientIdx = cards.length % CARD_GRADIENTS.length;
      const created: CardInfo = {
        id: `card-${c.cardId}`,
        bankName: c.cardCompany,
        cardName: c.cardName,
        cardNumber: c.maskedCardNo,
        validThru: c.validThru,
        gradient: CARD_GRADIENTS[gradientIdx],
        balance: c.balance ?? 0,
        interestRate: '연 0.0%',
        bankType: c.cardCompany,
        monthlyTxCount: c.monthlyTxCount ?? 0,
      };
      setCards([...cards, created]);
      setNewCard({ bankName: '', cardName: '', cardNumber: '', validThru: '' });
      setCurrentCardIdx(cards.length);
    } catch (err) {
      console.error('[카드 등록 실패]', err);
    }
  };

  // ==========================================


  // 카드 뷰


  // ==========================================
  if (view === 'cards') {
    const totalTxs = inboxTxs.length;
    return (
      <div className="max-w-[500px] mx-auto">
        {/* shake 애니메이션 주입 */}
        {deleteMode && <style>{shakeCSS}</style>}

        {/* 삭제 / 완료 버튼 (카드 추가 슬롯에서는 공간 유지, 숨김) */}
        <div className="flex justify-end mb-3" style={{ visibility: isAddSlot ? 'hidden' : 'visible' }}>
          <button
            onClick={() => setDeleteMode(!deleteMode)}
            className="px-4 py-1.5 rounded-[10px] border-none text-[0.78em] font-bold cursor-pointer font-[inherit] transition-all duration-200"
            style={{
              background: deleteMode ? 'var(--color-pet-green)' : 'var(--color-pet-red-light)',
              color: deleteMode ? '#fff' : 'var(--color-pet-red)',
            }}
          >
            {deleteMode ? '완료' : '삭제'}
          </button>
        </div>

        {/* 지출 요약 (카드 추가 슬롯에서는 공간 유지, 숨김) */}
        <div className="text-center mb-6" style={{ visibility: isAddSlot ? 'hidden' : 'visible' }}>
          <div className="text-[0.8em] text-[var(--color-pet-text-secondary)]">카드 이번달 지출</div>
          <div className="text-[2em] font-extrabold text-[var(--color-pet-text-dark)] mt-1">
            ₩{card ? card.balance.toLocaleString() : '0'}
          </div>
        </div>

        {/* 카드 캐러셀 — 드래그 지원 */}
        <div className="flex justify-center mb-5" style={{ height: 420, position: 'relative' }}>
          <AnimatePresence mode="wait" custom={dirRef.current} initial={false}>
            <motion.div
              key={currentCardIdx}
              custom={dirRef.current}
              drag={deleteMode ? false : 'x'}
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.3}
              onDragEnd={(_: any, info: PanInfo) => {
                if (Math.abs(info.offset.x) > 60) {
                  if (info.offset.x < 0 && currentCardIdx < totalSlots - 1) {
                    dirRef.current = 1;
                    setCurrentCardIdx(currentCardIdx + 1);
                  } else if (info.offset.x > 0 && currentCardIdx > 0) {
                    dirRef.current = -1;
                    setCurrentCardIdx(currentCardIdx - 1);
                  }
                }
              }}
              variants={{
                enter: (dir: number) => ({ x: dir * 300, opacity: 0 }),
                center: { x: 0, opacity: 1 },
                exit: (dir: number) => ({ x: dir * -300, opacity: 0 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              style={{ touchAction: 'pan-y' }}
            >
              {isAddSlot ? (
                // ==========================================

                // 카드 추가 슬롯 (점선 + 아이콘)

                // ==========================================
                <div className="relative">
                  <div
                    onClick={() => setView('addCard')}
                    className="w-[280px] h-[400px] rounded-[20px] bg-[var(--color-pet-surface)] border-[2.5px] border-dashed border-[var(--color-pet-text-muted)] flex flex-col justify-center items-center gap-3 cursor-pointer transition-all duration-200"
                    style={{ boxShadow: '0 20px 60px rgba(0,0,0,0.08)' }}
                  >
                    <div className="w-14 h-14 rounded-full bg-[var(--color-pet-bg)] flex items-center justify-center text-[1.8em] text-[var(--color-pet-text-muted)]">
                      +
                    </div>
                    <div className="text-[0.95em] font-bold text-[var(--color-pet-text-muted)]">
                      카드 추가
                    </div>
                  </div>
                </div>
              ) : (
                // ==========================================

                // 기존 카드

                // ==========================================
                <div className="relative">
                  <div onClick={async () => {
                    if (deleteMode) return;
                    const txs = await fetchTransactionsFromApi(card!.id);
                    setInboxTxs(txs);
                    setView('list');
                  }}
                  className="w-[280px] h-[400px] rounded-[20px] p-7 box-border flex flex-col justify-between relative overflow-hidden"
                  style={{
                    background: card!.gradient,
                    color: card!.id === 'kakao' ? '#3C1E1E' : '#fff',
                    cursor: deleteMode ? 'default' : 'pointer',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.15)',
                    animation: deleteMode ? 'cardShake 0.4s ease-in-out infinite' : 'none',
                  }}
                  >
                    <div className="absolute -top-10 -right-10 w-[200px] h-[200px] rounded-full bg-white/[0.06]" />
                    <div>
                      <div className="flex justify-between">
                        <span className="text-[1.05em] font-bold">{card!.bankName}</span>
                        <span className="text-[1.4em] opacity-80">💳</span>
                      </div>
                      <div className="w-10 h-[30px] rounded-[6px] mt-4" style={{ background: 'linear-gradient(135deg, #D4A843, #C9952E)' }} />
                    </div>
                    <div className="text-[1.1em] font-semibold tracking-[0.15em] font-mono">{card!.cardNumber}</div>
                    <div>
                      <div className="text-[0.78em] opacity-70">{card!.cardName}</div>
                      <div className="flex justify-between mt-1">
                        <span className="text-[0.72em] opacity-60">VALID THRU</span>
                        <span className="text-[0.88em] font-bold">{card!.validThru}</span>
                      </div>
                    </div>
                  </div>

                  {/* 삭제 모드 "-" 뱃지 */}
                  {deleteMode && (
                    <button
                      onClick={() => handleDeleteCard(currentCardIdx)}
                      className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#FF3B30] border-2 border-white text-white text-[1.1em] font-bold flex items-center justify-center cursor-pointer shadow-[0_2px_8px_rgba(255,59,48,0.4)] z-10 leading-none"
                    >
                      −
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 도트 인디케이터 */}
        <div className="flex justify-center items-center gap-4 mb-5">
          <button onClick={() => { dirRef.current = -1; setCurrentCardIdx(Math.max(0, currentCardIdx - 1)); }}
            className="bg-transparent border-none text-[1.1em] text-[var(--color-pet-text-dim)] cursor-pointer">‹</button>
          <div className="flex gap-1.5">
            {Array.from({ length: totalSlots }).map((_, i) => (
              <div key={i} onClick={() => { dirRef.current = i > currentCardIdx ? 1 : -1; setCurrentCardIdx(i); }}
                className="h-2 rounded cursor-pointer transition-all duration-300"
                style={{
                  width: i === currentCardIdx ? 20 : 8,
                  background: i === currentCardIdx
                    ? (i >= cards.length ? 'var(--color-pet-green)' : 'var(--color-pet-text-dark)')
                    : '#d8d8dc',
                }} />
            ))}
          </div>
          <button onClick={() => { dirRef.current = 1; setCurrentCardIdx(Math.min(totalSlots - 1, currentCardIdx + 1)); }}
            className="bg-transparent border-none text-[1.1em] text-[var(--color-pet-text-dim)] cursor-pointer">›</button>
        </div>

        {/* 하단 요약 카드 — 카드 선택 시만 표시 */}
        {!isAddSlot && card && (
          <div className="flex gap-2">
            <div className="flex-1 bg-[var(--color-pet-surface)] rounded-[14px] px-[18px] py-3.5 text-center border border-[var(--color-pet-border)]">
              <div className="text-[0.72em] text-[var(--color-pet-text-secondary)]">이번달 거래</div>
              <div className="text-[1.2em] font-extrabold text-[var(--color-pet-text-dark)] mt-1">{card.monthlyTxCount}건</div>
            </div>
            <div className="flex-1 bg-[var(--color-pet-surface)] rounded-[14px] px-[18px] py-3.5 text-center border border-[var(--color-pet-border)]">
              <div className="text-[0.72em] text-[var(--color-pet-text-secondary)]">카드 유형</div>
              <div className="text-[1.05em] font-extrabold text-[var(--color-pet-text-dark)] mt-1">{card.bankType}</div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================


  // 거래 상세 (해당 거래 1건만 표시)


  // ==========================================
  if (view === 'detail' && selectedDate) {
    // 선택된 tx만 포함하는 데이터 세트 만들기
    const allTxsForDate = txByDate[selectedDate] || [];
    const filteredTxs = selectedTxId
      ? allTxsForDate.filter(t => t.id === selectedTxId)
      : allTxsForDate;
    const singleTxByDate: Record<string, TransactionItem[]> = { [selectedDate]: filteredTxs };

    return (
      <div className="max-w-[500px] mx-auto">
        <Transaction
          dateString={selectedDate}
          transactionsByDate={singleTxByDate}
          categoryColors={CATEGORY_COLORS}
          categoryIcons={CATEGORY_STICKERS}
          onClose={() => { setSelectedTxId(null); setView('list'); }}
          onAdd={() => setView('add')}
          onEdit={(tx) => {
            setEditingTx(tx);
            setView('edit');
          }}
          onDelete={(_txId) => {
            // 삭제 API 연동 예정
          }}
        />
      </div>
    );
  }

  // ==========================================


  // 추가 (TransactionAddForm 직접 사용)


  // ==========================================
  if (view === 'add') {
    return (
      <div className="max-w-[500px] mx-auto">
        <TransactionAddForm
          dateString={selectedDate || new Date().toISOString().slice(0, 10)}
          categoryOptions={CATEGORY_LIST}
          petList={PET_LIST}
          initialAmount={addFormAmount}
          onSave={(data) => {
            if (selectedTxId) {
              setAiStates(prev => ({ ...prev, [selectedTxId]: 'confirmed' }));
            }
            setSelectedTxId(null);
            setView('list');
          }}
          onCancel={() => {
            setSelectedTxId(null);
            setView('list');
          }}
        />
      </div>
    );
  }

  // ==========================================


  // 카드 추가 폼


  // ==========================================
  if (view === 'addCard') {
    return (
      <div className="max-w-[500px] mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => setView('cards')}
            className="bg-transparent border-none text-[1.2em] cursor-pointer">←</button>
          <span className="text-[1.05em] font-extrabold text-[var(--color-pet-text-dark)]">카드 추가</span>
        </div>

        <div className="bg-[var(--color-pet-surface)] rounded-2xl px-5 py-6 border border-[var(--color-pet-border)] flex flex-col gap-3.5">
          <div className="text-center text-[2em] mb-1">💳</div>

          <div>
            <label className="text-[0.72em] font-semibold text-[var(--color-pet-text-secondary)] mb-1 block">은행명 *</label>
            <input
              placeholder="예: 토스뱅크"
              value={newCard.bankName}
              onChange={(e) => setNewCard({ ...newCard, bankName: e.target.value })}
              className={cardInputCls}
            />
          </div>

          <div>
            <label className="text-[0.72em] font-semibold text-[var(--color-pet-text-secondary)] mb-1 block">카드 이름</label>
            <input
              placeholder="예: 토스 체크카드"
              value={newCard.cardName}
              onChange={(e) => setNewCard({ ...newCard, cardName: e.target.value })}
              className={cardInputCls}
            />
          </div>

          <div>
            <label className="text-[0.72em] font-semibold text-[var(--color-pet-text-secondary)] mb-1 block">카드번호 *</label>
            <input
              placeholder="1234 **** **** 5678"
              value={newCard.cardNumber}
              onChange={(e) => setNewCard({ ...newCard, cardNumber: e.target.value })}
              className={cardInputCls}
            />
          </div>

          <div>
            <label className="text-[0.72em] font-semibold text-[var(--color-pet-text-secondary)] mb-1 block">유효기간</label>
            <input
              placeholder="MM/YY"
              value={newCard.validThru}
              onChange={(e) => setNewCard({ ...newCard, validThru: e.target.value })}
              className={cardInputCls}
            />
          </div>

          <button
            onClick={() => { handleAddCard(); setView('cards'); }}
            disabled={!newCard.bankName.trim() || !newCard.cardNumber.trim()}
            className="py-3.5 rounded-[14px] border-none mt-2 text-[0.95em] font-bold cursor-pointer font-[inherit] transition-all duration-200"
            style={{
              background: newCard.bankName.trim() && newCard.cardNumber.trim()
                ? 'var(--color-pet-green)' : 'var(--color-pet-border)',
              color: newCard.bankName.trim() && newCard.cardNumber.trim()
                ? '#fff' : 'var(--color-pet-text-muted)',
            }}
          >
            카드 등록
          </button>
        </div>
      </div>
    );
  }

  // ==========================================


  // 수정 (TransactionFormRouter)


  // ==========================================
  if (view === 'edit') {
    return (
      <div className="max-w-[500px] mx-auto">
        <TransactionForm
          mode="edit"
          transaction={editingTx ?? undefined}
          dateString={selectedDate}
          categoryOptions={CATEGORY_LIST}
          petList={PET_LIST}
          onSave={(data) => {
            setEditingTx(null);
            setView('list');
          }}
          onCancel={() => {
            setEditingTx(null);
            setView('list');
          }}
        />
      </div>
    );
  }

  // ==========================================


  // PetLedgerInbox 리스트 뷰


  // ==========================================
  if (!card) return null;
  return (
    <div className="max-w-[500px] mx-auto">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => setView('cards')}
          className="bg-transparent border-none text-[1.2em] cursor-pointer">←</button>
        <span className="text-[1.05em] font-extrabold text-[var(--color-pet-text-dark)]">{card.cardName.replace(' 체크카드', '')}</span>
      </div>

      <div className="bg-white rounded-2xl p-5 mb-3">
        <div className="text-[0.72em] text-[#007AFF] font-medium">{card.bankName} {card.cardNumber}</div>
        <div className="text-[1.8em] font-extrabold text-[var(--color-pet-text-dark)] mt-1">{card.balance.toLocaleString()}원</div>
        <div className="text-[0.72em] text-[var(--color-pet-text-secondary)] mt-0.5">{card.interestRate}</div>
      </div>


      {/* ─── 날짜별 거래 내역 그룹 ─── */}
      {Object.entries(txByDate)
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([date, txs]) => {
          const dateObj = new Date(date + 'T00:00:00');
          const dateLabel = `${dateObj.getMonth() + 1}월 ${dateObj.getDate()}일`;
          const dayTotal = txs.reduce((s, t) => s + t.amount, 0);
          return (
            <div key={date} className="mb-3.5">
              {/* 날짜 헤더 */}
              <div className="flex justify-between items-center px-3.5 py-2.5 bg-[var(--color-pet-bg-light)] rounded-t-[14px]">
                <span className="text-[0.82em] font-bold text-[var(--color-pet-text-dark)]">{dateLabel}</span>
                <span className="text-[0.78em] font-bold text-[#FF3B30]">
                  -{dayTotal.toLocaleString()}원
                </span>
              </div>

              {/* 거래 리스트 */}
              {txs.map((tx, idx) => {
                const isPetCat = PET_CATEGORIES.has(tx.category);
                const aiState = aiStates[tx.id]; // undefined = pending, 'confirmed', 'rejected'
                const isConfirmed = aiState === 'confirmed';
                const isRejected = aiState === 'rejected';
                const isPending = isPetCat && !aiState;

                return (
                  <div key={tx.id}
                    className="px-3.5 py-3"
                    style={{
                      background: isRejected ? '#fafafa'
                        : isConfirmed ? '#f0f7ff'
                        : isPending ? 'linear-gradient(135deg, #fff8f0, #fff3e0)'
                        : '#fff',
                      borderBottom: idx < txs.length - 1 ? '1px solid #f0f0f2' : 'none',
                      borderLeft: isConfirmed ? '3px solid #42A5F5' : isPending ? '3px solid #FFB74D' : isRejected ? '3px solid #e8e8ea' : '3px solid transparent',
                      borderRadius: idx === txs.length - 1 ? '0 0 14px 14px' : 0,
                    }}>
                    {/* 상단: 거래 정보 — 클릭 시 해당 거래 상세 진입 */}
                    <div
                      onClick={() => {
                        setSelectedDate(date);
                        setSelectedTxId(tx.id);
                        setAddFormAmount(tx.amount);
                        setView('add');
                      }}
                      className="flex justify-between items-center cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-9 h-9 rounded-[10px] flex items-center justify-center text-[1em] text-white font-bold"
                          style={{
                            background: isRejected ? '#d8d8dc' : (tx.categoryColor || '#eee'),
                            opacity: isRejected ? 0.5 : 1,
                          }}>
                          {tx.category.slice(0, 1)}
                        </div>
                        <div>
                          <div className={`text-[0.82em] font-semibold ${isRejected ? 'text-[#b0b0b5] line-through' : 'text-[var(--color-pet-text-dark)]'}`}>
                            {tx.store}
                          </div>
                          <div className={`text-[0.65em] mt-px ${isRejected ? 'text-[#d0d0d5]' : 'text-[var(--color-pet-text-secondary)]'}`}>
                            {tx.category} · {tx.time}
                            {tx.pets.length > 0 && <span> · {tx.pets.join(', ')}</span>}
                          </div>
                        </div>
                      </div>
                      <div className={`text-[0.85em] font-bold ${isRejected ? 'text-[var(--color-pet-text-dim)] line-through' : 'text-[var(--color-pet-text-dark)]'}`}>
                        -{tx.amount.toLocaleString()}원
                      </div>
                    </div>

                    {/* AI 퀵 액션: 펫 카테고리 & 미확정 */}
                    {isPending && (
                      <div className="flex gap-1.5 mt-2.5">
                        <button
                          onClick={() => setAiStates(prev => ({ ...prev, [tx.id]: 'confirmed' }))}
                          className="flex-1 py-2 rounded-[10px] border-none text-white text-[0.72em] font-bold cursor-pointer font-[inherit] shadow-[0_2px_8px_rgba(255,149,0,0.25)]"
                          style={{ background: 'linear-gradient(135deg, #FF9500, #FF8000)' }}
                        >
                          👍 맞아요
                        </button>
                        <button
                          onClick={() => setAiStates(prev => ({ ...prev, [tx.id]: 'rejected' }))}
                          className="flex-1 py-2 rounded-[10px] bg-white border-[1.5px] border-[#e8e8ea] text-[var(--color-pet-text-secondary)] text-[0.72em] font-bold cursor-pointer font-[inherit]"
                        >
                          👎 아님
                        </button>
                      </div>
                    )}

                    {/* 확정됨 뱃지 */}
                    {isConfirmed && (
                      <div className="mt-1.5 flex items-center gap-1 text-[0.62em] text-[#42A5F5] font-semibold">
                        ✓ 펫 가계부에 담김
                      </div>
                    )}

                    {/* 제외됨 뱃지 */}
                    {isRejected && (
                      <div className="mt-1.5 flex items-center gap-1 text-[0.62em] text-[var(--color-pet-text-dim)]">
                        🚫 일반 지출
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
    </div>
  );
}
