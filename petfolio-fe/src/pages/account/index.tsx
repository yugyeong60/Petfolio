import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { motion, AnimatePresence, type PanInfo } from 'framer-motion';
import { TransactionFormRouter as TransactionForm, TransactionAddForm } from '@/features/transaction';
import type { TransactionItem } from '@/features/transaction';
import { getTransactions } from '@/features/transaction/api/getTransactionsApi';
import { getTransactionDetail } from '@/features/transaction/api/getTransactionDetailApi';
import { saveTransactionDetails } from '@/features/transaction/api/saveTransactionDetailApi';
import { updateTransactionDetails } from '@/features/transaction/api/updateTransactionDetailApi';
import { updatePetExpense } from '@/features/transaction/api/updatePetExpenseApi';
import { registerCard } from '@/features/finance/api/cardApi';
import { useCards } from '@/features/finance/context/CardContext';
import type { TransactionDetailData, TransactionDetailsRequest } from '@/features/transaction/types/transactionDetail';
import type { TransactionListItem } from '@/features/transaction/types/transaction';
import { CATEGORY_COLORS, CATEGORY_STICKERS } from '@/shared/constants/categories';
import { useCategories } from '@/shared/context/CategoryContext';
import { usePets } from '@/features/pet';
import { formatCardNumber, formatValidThru, sanitizeName } from '@/shared/utils/cardUtils';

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
  const { cards: contextCards, refresh: refreshCards } = useCards();
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const dirRef = useRef(1);
  const [txList, setTxList] = useState<TransactionListItem[]>([]);
  const { petNames } = usePets();
  const { categoryNames } = useCategories();

  // Map context cards to local CardInfo format
  const cards: CardInfo[] = contextCards.map((c, idx) => ({
    id: `card-${c.cardId}`,
    bankName: c.cardCompany,
    cardName: c.cardName,
    cardNumber: c.maskedCardNo,
    validThru: c.validThru || '',
    gradient: CARD_GRADIENTS[idx % CARD_GRADIENTS.length],
    balance: c.balance ?? 0,
    interestRate: '연 0.0%',
    bankType: c.cardCompany,
    monthlyTxCount: c.monthlyTxCount ?? 0,
  }));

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
    if (cards.length > 0) {
      loadTransactions(cards[0].id);
    }
  }, [contextCards.length]);

  const [selectedDate, setSelectedDate] = useState<string | undefined>();
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);
  const [selectedTxItem, setSelectedTxItem] = useState<TransactionListItem | null>(null);
  const [editingTx, setEditingTx] = useState<TransactionItem | null>(null);
  const [addFormAmount, setAddFormAmount] = useState(0);
  const [detailData, setDetailData] = useState<TransactionDetailData | null>(null);

  const [deleteMode, setDeleteMode] = useState(false);
  const [newCard, setNewCard] = useState({ bankName: '', cardName: '', cardNumber: '', validThru: '' });
  const [cardStepIdx, setCardStepIdx] = useState(0);
  const [cardStepDir, setCardStepDir] = useState(1);
  const cardInputRef = useRef<HTMLInputElement>(null);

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
    // Delete from context would need a delete API; for now just adjust index
    if (currentCardIdx >= cards.length - 1) setCurrentCardIdx(Math.max(0, cards.length - 2));
    if (cards.length <= 1) setDeleteMode(false);
  };

  const handleAddCard = async () => {
    if (!newCard.bankName.trim() || !newCard.cardNumber.trim()) return;
    try {
      await registerCard({
        cardNo: newCard.cardNumber.trim(),
        cvc: '000',
      });
      await refreshCards();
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
          categoryOptions={categoryNames}
          petList={petNames}
          initialAmount={0}
          maxAmount={addFormAmount}
          merchantName={selectedTxItem?.merchantName}
          onSave={async (data) => {
            if (selectedTxId) {
              try {
                const reqData: TransactionDetailsRequest = {
                  classifications: (data.items || []).map(item => ({
                    categoryId: categoryNames.indexOf(item.what) + 1 || 99,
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
    const CARD_STEPS = ['bankName', 'cardName', 'cardNumber', 'validThru', 'confirm'] as const;
    const CARD_QUESTIONS: Record<string, string> = {
      bankName: '어떤 은행 카드인가요?',
      cardName: '카드 이름을 알려주세요',
      cardNumber: '카드 번호를 입력해주세요',
      validThru: '유효기간은 언제까지인가요?',
      confirm: '카드 정보를 확인해주세요',
    };
    const CARD_PLACEHOLDERS: Record<string, string> = {
      bankName: '예: 토스뱅크, 신한, 국민',
      cardName: '예: 토스 체크카드',
      cardNumber: '1234 5678 9012 3456',
      validThru: 'MM/YY',
    };

    const step = CARD_STEPS[cardStepIdx];
    const progress = ((cardStepIdx + 1) / CARD_STEPS.length) * 100;
    const cardGoNext = () => { setCardStepDir(1); setCardStepIdx(s => Math.min(s + 1, CARD_STEPS.length - 1)); };
    const cardGoBack = () => { setCardStepDir(-1); setCardStepIdx(s => Math.max(s - 1, 0)); };
    const cardHandleStepNext = () => {
      if (step === 'bankName' && !newCard.bankName.trim()) return;
      if (step === 'cardNumber' && !newCard.cardNumber.trim()) return;
      cardGoNext();
    };
    const cardHandleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') { e.preventDefault(); cardHandleStepNext(); }
    };
    const cardPreviewGradient = CARD_GRADIENTS[cards.length % CARD_GRADIENTS.length];
    const slideVariants = {
      enter: (d: number) => ({ opacity: 0, y: d > 0 ? 60 : -60 }),
      center: { opacity: 1, y: 0 },
      exit: (d: number) => ({ opacity: 0, y: d > 0 ? -30 : 30 }),
    };

    return (
      <div className="max-w-[500px] mx-auto" style={{ minHeight: '70vh', display: 'flex', flexDirection: 'column' }}>
        {/* Progress bar */}
        <div style={{ height: '3px', background: 'rgba(0,0,0,0.06)', borderRadius: '2px', marginBottom: '16px' }}>
          <motion.div
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            style={{ height: '100%', background: 'linear-gradient(90deg, #3182f6, #6db3f2)', borderRadius: '2px' }}
          />
        </div>

        {/* Back button */}
        {cardStepIdx > 0 ? (
          <button onClick={cardGoBack}
            className="bg-transparent border-none cursor-pointer text-[1.2em] mb-4 self-start"
            style={{ color: 'var(--color-pet-text-secondary)' }}>
            ←
          </button>
        ) : (
          <button onClick={() => { setView('cards'); setCardStepIdx(0); }}
            className="bg-transparent border-none cursor-pointer text-[1.2em] mb-4 self-start"
            style={{ color: 'var(--color-pet-text-secondary)' }}>
            ←
          </button>
        )}

        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-start', paddingTop: '40px' }}>
          {/* Card preview */}
          <div
            className="w-[200px] h-[125px] rounded-[14px] mb-8 p-4 flex flex-col justify-between relative overflow-hidden"
            style={{ background: cardPreviewGradient, color: '#fff', boxShadow: '0 10px 30px rgba(0,0,0,0.15)' }}
          >
            <div className="absolute -top-5 -right-5 w-[80px] h-[80px] rounded-full bg-white/[0.08]" />
            <div className="flex justify-between items-start">
              <span className="text-[0.7em] font-bold">{newCard.bankName || '은행명'}</span>
              <span className="text-[0.9em]">💳</span>
            </div>
            <div className="text-[0.6em] font-mono tracking-[0.1em] opacity-90">
              {newCard.cardNumber || '•••• •••• •••• ••••'}
            </div>
            <div className="flex justify-between items-end">
              <span className="text-[0.55em] opacity-70">{newCard.cardName || '카드 이름'}</span>
              <span className="text-[0.55em] font-bold">{newCard.validThru || 'MM/YY'}</span>
            </div>
          </div>

          <AnimatePresence mode="wait" custom={cardStepDir}>
            <motion.div
              key={step}
              custom={cardStepDir}
              variants={slideVariants}
              initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1] }}
              style={{ width: '100%', maxWidth: '360px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}
            >
              <h2 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--color-pet-text-dark)', textAlign: 'center', margin: '0 0 24px', letterSpacing: '-0.02em' }}>
                {CARD_QUESTIONS[step]}
              </h2>

              {/* Input Steps */}
              {step !== 'confirm' && (
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <input
                    ref={cardInputRef}
                    type="text"
                    value={step === 'bankName' ? newCard.bankName
                      : step === 'cardName' ? newCard.cardName
                      : step === 'cardNumber' ? newCard.cardNumber
                      : newCard.validThru}
                    onChange={e => {
                      const val = e.target.value;
                      if (step === 'bankName') setNewCard(c => ({ ...c, bankName: sanitizeName(val) }));
                      else if (step === 'cardName') setNewCard(c => ({ ...c, cardName: sanitizeName(val) }));
                      else if (step === 'cardNumber') setNewCard(c => ({ ...c, cardNumber: formatCardNumber(val) }));
                      else setNewCard(c => ({ ...c, validThru: formatValidThru(val) }));
                    }}
                    onKeyDown={cardHandleKeyDown}
                    placeholder={CARD_PLACEHOLDERS[step]}
                    style={{
                      width: '100%', padding: '18px 20px',
                      fontSize: '18px', fontWeight: 700,
                      textAlign: 'center',
                      border: 'none', borderBottom: '3px solid #3182f6',
                      borderRadius: '0', background: 'transparent',
                      outline: 'none', color: 'var(--color-pet-text-dark, #1a1a2e)',
                      boxSizing: 'border-box',
                    }}
                  />
                  <div style={{ display: 'flex', gap: '10px' }}>
                    {(step === 'cardName' || step === 'validThru') && (
                      <button
                        onClick={cardGoNext}
                        className="py-3.5 rounded-[14px] border-none text-[0.95em] font-bold cursor-pointer font-[inherit] transition-all"
                        style={{ flex: 1, background: 'var(--color-pet-grid)', color: 'var(--color-pet-text-secondary)' }}
                      >
                        건너뛰기
                      </button>
                    )}
                    <button
                      onClick={cardHandleStepNext}
                      disabled={step === 'bankName' ? !newCard.bankName.trim() : step === 'cardNumber' ? !newCard.cardNumber.trim() : false}
                      className="py-3.5 rounded-[14px] border-none text-[0.95em] font-bold cursor-pointer font-[inherit] transition-all"
                      style={{
                        flex: (step === 'cardName' || step === 'validThru') ? 2 : 1,
                        background: (step === 'bankName' && !newCard.bankName.trim()) || (step === 'cardNumber' && !newCard.cardNumber.trim())
                          ? 'var(--color-pet-border)' : '#3182f6',
                        color: (step === 'bankName' && !newCard.bankName.trim()) || (step === 'cardNumber' && !newCard.cardNumber.trim())
                          ? 'var(--color-pet-text-muted)' : '#fff',
                      }}
                    >
                      다음
                    </button>
                  </div>
                </div>
              )}

              {/* Confirm Step */}
              {step === 'confirm' && (
                <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <div className="bg-[var(--color-pet-surface)] rounded-2xl px-5 py-4 border border-[var(--color-pet-border)]">
                    {[
                      { label: '은행명', value: newCard.bankName },
                      { label: '카드 이름', value: newCard.cardName || `${newCard.bankName} 카드` },
                      { label: '카드번호', value: newCard.cardNumber },
                      { label: '유효기간', value: newCard.validThru || '-' },
                    ].map((item, idx) => (
                      <div key={idx} className={`flex justify-between py-2.5 ${idx < 3 ? 'border-b border-[var(--color-pet-border)]' : ''}`}>
                        <span className="text-[0.82em] text-[var(--color-pet-text-secondary)]">{item.label}</span>
                        <span className="text-[0.88em] font-bold text-[var(--color-pet-text-dark)]">{item.value}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => { handleAddCard(); setCardStepIdx(0); setView('cards'); }}
                    className="py-3.5 rounded-[14px] border-none text-[0.95em] font-bold cursor-pointer font-[inherit] transition-all"
                    style={{ background: '#3182f6', color: '#fff' }}
                  >
                    카드 등록하기
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* 나중에 할게요 */}
        {step !== 'confirm' && (
          <div style={{ textAlign: 'center', paddingBottom: '24px' }}>
            <span onClick={() => { setView('cards'); setCardStepIdx(0); }}
              style={{ fontSize: '14px', color: 'var(--color-pet-text-secondary)', cursor: 'pointer' }}>
              나중에 할게요
            </span>
          </div>
        )}
      </div>
    );
  }

  if (view === 'edit') {
    return (
      <div className="max-w-[500px] mx-auto">
        <TransactionAddForm
          dateString={selectedDate || new Date().toISOString().slice(0, 10)}
          categoryOptions={categoryNames}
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
                    categoryId: categoryNames.indexOf(item.what) + 1 || 99,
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
