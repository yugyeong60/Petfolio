import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence, type PanInfo } from 'framer-motion';
import { TransactionFormRouter as TransactionForm, TransactionAddForm } from '@/features/transaction';
import type { TransactionItem } from '@/features/transaction';
import { getTransactions } from '@/features/transaction/api/getTransactionsApi';
import { syncTransactions } from '@/features/transaction/api/syncTransactionApi';
import { getTransactionDetail } from '@/features/transaction/api/getTransactionDetailApi';
import { saveTransactionDetails } from '@/features/transaction/api/saveTransactionDetailApi';
import { updateTransactionDetails } from '@/features/transaction/api/updateTransactionDetailApi';
import { updatePetExpense } from '@/features/transaction/api/updatePetExpenseApi';
import type { TransactionDetailData, TransactionDetailsRequest } from '@/features/transaction/types/transactionDetail';
import type { TransactionListItem } from '@/features/transaction/types/transaction';
import { CATEGORY_COLORS, CATEGORY_STICKERS, CATEGORY_LIST } from '@/shared/constants/categories';
import { usePets } from '@/features/pet';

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

type View = 'cards' | 'list' | 'add' | 'edit' | 'addCard';

const CARD_GRADIENTS = [
  'linear-gradient(135deg, #4A90D9 0%, #357ABD 50%, #2868A8 100%)',
  'linear-gradient(135deg, #FEE500 0%, #E5C800 50%, #CCB200 100%)',
  'linear-gradient(135deg, #34C759 0%, #28A745 50%, #1E8C3A 100%)',
  'linear-gradient(135deg, #FF6B6B 0%, #E55555 50%, #CC4444 100%)',
  'linear-gradient(135deg, #8E44AD 0%, #7D3C98 50%, #6C3483 100%)',
  'linear-gradient(135deg, #2C3E50 0%, #34495E 50%, #1C2833 100%)',
];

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

const cardInputCls = "w-full px-3.5 py-3 rounded-xl border border-[var(--color-pet-border)] text-[0.88em] bg-[var(--color-pet-bg)] font-[inherit] outline-none box-border";

export default function AccountPage() {
  const router = useRouter();
  const [view, setView] = useState<View>('cards');
  const [cards, setCards] = useState<CardInfo[]>([]);
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const dirRef = useRef(1);
  const [txList, setTxList] = useState<TransactionListItem[]>([]);
  const [syncing, setSyncing] = useState(false);
  const { petNames } = usePets();

  const loadTransactions = useCallback(async (cardId: string) => {
    try {
      const numericId = Number(cardId.replace('card-', ''));
      const res = await getTransactions(numericId);
      setTxList(res.data?.content || []);
    } catch (err) {
      console.error('[거래내역 fetch 실패]', err);
      setTxList([]);
    }
  }, []);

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
          loadTransactions(list[0].id);
        }
      })
      .catch((err) => console.error('[카드 fetch 실패]', err));
  }, [loadTransactions]);

  const [selectedDate, setSelectedDate] = useState<string | undefined>();
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);
  const [selectedTxItem, setSelectedTxItem] = useState<TransactionListItem | null>(null);
  const [editingTx, setEditingTx] = useState<TransactionItem | null>(null);
  const [addFormAmount, setAddFormAmount] = useState(0);
  const [detailData, setDetailData] = useState<TransactionDetailData | null>(null);

  const [deleteMode, setDeleteMode] = useState(false);
  const [newCard, setNewCard] = useState({ bankName: '', cardName: '', cardNumber: '', validThru: '' });

  const isAddSlot = currentCardIdx >= cards.length;
  const card = isAddSlot ? null : cards[currentCardIdx];

  const txByDate: Record<string, (TransactionListItem & { dateStr: string; timeStr: string })[]> = {};
  for (const tx of txList) {
    const dateStr = tx.transactionDate?.split('T')[0] || '';
    if (!dateStr) continue;
    if (!txByDate[dateStr]) txByDate[dateStr] = [];
    const timeStr = tx.transactionDate?.split('T')[1]?.substring(0, 5) || '';
    txByDate[dateStr].push({ ...tx, dateStr, timeStr });
  }

  const handleSync = async () => {
    if (!card || syncing) return;
    setSyncing(true);
    try {
      const numericId = Number(card.id.replace('card-', ''));
      await syncTransactions(numericId);
      await loadTransactions(card.id);
    } catch (err) {
      console.error('[동기화 실패]', err);
    } finally {
      setSyncing(false);
    }
  };

  const handleTxClick = async (tx: TransactionListItem & { dateStr: string; timeStr: string }) => {
    setSelectedDate(tx.dateStr);
    setSelectedTxId(String(tx.transactionId));
    setSelectedTxItem(tx);
    setAddFormAmount(tx.amount);

    if (tx.isClassified) {
      try {
        const res = await getTransactionDetail(tx.transactionId);
        setDetailData(res.data || null);
      } catch {
        setDetailData(null);
      }
      setView('edit');
    } else {
      setDetailData(null);
      setView('add');
    }
  };
  const totalSlots = cards.length + 1;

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

  if (view === 'cards') {
    const totalTxs = txList.length;
    return (
      <div className="max-w-[500px] mx-auto">
        { }
        {deleteMode && <style>{shakeCSS}</style>}

        { }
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

        { }
        <div className="text-center mb-6" style={{ visibility: isAddSlot ? 'hidden' : 'visible' }}>
          <div className="text-[0.8em] text-[var(--color-pet-text-secondary)]">카드 이번달 지출</div>
          <div className="text-[2em] font-extrabold text-[var(--color-pet-text-dark)] mt-1">
            ₩{card ? card.balance.toLocaleString() : '0'}
          </div>
        </div>

        { }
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

                <div className="relative">
                  <div onClick={async () => {
                    if (deleteMode) return;
                    await loadTransactions(card!.id);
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

                  { }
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

        { }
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

        { }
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



  if (view === 'add') {
    return (
      <div className="max-w-[500px] mx-auto">
        <TransactionAddForm
          dateString={selectedDate || new Date().toISOString().slice(0, 10)}
          categoryOptions={CATEGORY_LIST}
          petList={petNames}
          initialAmount={0}
          maxAmount={addFormAmount}
          merchantName={selectedTxItem?.merchantName}
          onSave={async (data) => {
            if (selectedTxId) {
              try {
                const reqData: TransactionDetailsRequest = {
                  classifications: (data.items || []).map(item => ({
                    categoryId: CATEGORY_LIST.indexOf(item.what) + 1 || 99,
                    amount: item.amount,
                    memo: '',
                    petAllocations: (item.whom || []).map((petName, i) => ({
                      petId: i + 1,
                      allocatedAmount: Math.floor(item.amount / (item.whom?.length || 1)),
                    })),
                  })),
                };
                await saveTransactionDetails(Number(selectedTxId), reqData);
              } catch (err) {
                console.error('[분류 저장 실패]', err);
              }
            }
            setSelectedTxId(null);
            setSelectedTxItem(null);
            if (card) loadTransactions(card.id);
            setView('list');
          }}
          onCancel={() => {
            setSelectedTxId(null);
            setSelectedTxItem(null);
            setView('list');
          }}
        />
      </div>
    );
  }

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

  if (view === 'edit') {
    return (
      <div className="max-w-[500px] mx-auto">
        <TransactionAddForm
          dateString={selectedDate || new Date().toISOString().slice(0, 10)}
          categoryOptions={CATEGORY_LIST}
          petList={petNames}
          initialAmount={selectedTxItem?.amount ?? 0}
          maxAmount={selectedTxItem?.amount ?? 0}
          merchantName={selectedTxItem?.merchantName}
          initialItems={
            detailData && detailData.classifications.length > 0
              ? detailData.classifications.map((cls, i) => ({
                id: `edit-${i}`,
                what: cls.categoryName,
                whom: cls.petAllocations.map(p => p.petName),
                amount: cls.amount,
              }))
              : undefined
          }
          onSave={async (data) => {
            if (selectedTxId) {
              try {
                const reqData: TransactionDetailsRequest = {
                  classifications: (data.items || []).map(item => ({
                    categoryId: CATEGORY_LIST.indexOf(item.what) + 1 || 99,
                    amount: item.amount,
                    memo: '',
                    petAllocations: (item.whom || []).map((petName, i) => ({
                      petId: i + 1,
                      allocatedAmount: Math.floor(item.amount / (item.whom?.length || 1)),
                    })),
                  })),
                };
                await updateTransactionDetails(Number(selectedTxId), reqData);
              } catch (err) {
                console.error('[분류 수정 실패]', err);
              }
            }
            setEditingTx(null);
            setSelectedTxId(null);
            setSelectedTxItem(null);
            setDetailData(null);
            if (card) loadTransactions(card.id);
            setView('list');
          }}
          onCancel={() => {
            setEditingTx(null);
            setSelectedTxId(null);
            setSelectedTxItem(null);
            setDetailData(null);
            setView('list');
          }}
        />
      </div>
    );
  }

  if (!card) return null;
  return (
    <div className="max-w-[500px] mx-auto">
      <div className="flex items-center gap-3 mb-4">
        <button onClick={() => setView('cards')}
          className="bg-transparent border-none text-[1.2em] cursor-pointer">←</button>
        <span className="text-[1.05em] font-extrabold text-[var(--color-pet-text-dark)]">{card.cardName.replace(' 체크카드', '')}</span>
      </div>

      <div className="bg-white rounded-2xl p-5 mb-3">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-[0.72em] text-[#007AFF] font-medium">{card.bankName} {card.cardNumber}</div>
            <div className="text-[1.8em] font-extrabold text-[var(--color-pet-text-dark)] mt-1">{card.balance.toLocaleString()}원</div>
            <div className="text-[0.72em] text-[var(--color-pet-text-secondary)] mt-0.5">{card.interestRate}</div>
          </div>
          <button
            onClick={handleSync}
            disabled={syncing}
            className="px-3.5 py-2 rounded-xl text-[0.72em] font-bold cursor-pointer border-none text-white font-[inherit] transition-all"
            style={{ background: syncing ? '#ccc' : 'linear-gradient(135deg, #42A5F5, #1976D2)', boxShadow: syncing ? 'none' : '0 2px 8px rgba(25,118,210,0.3)' }}
          >
            {syncing ? '⏳ 동기화 중...' : '🔄 동기화'}
          </button>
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
                <span className="text-[0.78em] font-bold text-[#FF3B30]">
                  -{dayTotal.toLocaleString()}원
                </span>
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
                    onClick={() => handleTxClick(tx)}
                  >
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
                                if (card) loadTransactions(card.id);
                              } catch (err) {
                                console.error('[반려동물 지출 해제 실패]', err);
                              }
                            }}
                          >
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
}
