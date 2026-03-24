import React, { useState, useCallback, useEffect } from 'react';
import { TransactionAddForm } from '@/features/transaction';
import type { TransactionItem } from '@/features/transaction';
import { getTransactions } from '@/features/transaction/api/getTransactionsApi';
import { getTransactionDetail } from '@/features/transaction/api/getTransactionDetailApi';
import { saveTransactionDetails } from '@/features/transaction/api/saveTransactionDetailApi';
import { updateTransactionDetails } from '@/features/transaction/api/updateTransactionDetailApi';
import { registerCard } from '@/features/finance/api/cardApi';
import { useCards } from '@/features/finance/context/CardContext';
import type { TransactionDetailData, TransactionDetailsRequest } from '@/features/transaction/types/transactionDetail';
import type { TransactionListItem } from '@/features/transaction/types/transaction';
import { useCategories } from '@/shared/context/CategoryContext';
import { usePets } from '@/features/pet';
import { CardSwiper, type CardInfo } from '@/features/finance/components/CardSwiper';
import { CardRegisterFlow } from '@/features/finance/components/CardRegisterFlow';
import { AccountTransactionList } from '@/features/transactionhistory/components/AccountTransactionList';
import { useToast } from '@/shared/context/ToastContext';

const CARD_GRADIENTS = [
  'linear-gradient(135deg, #4A90D9 0%, #357ABD 50%, #2868A8 100%)',
  'linear-gradient(135deg, #FEE500 0%, #E5C800 50%, #CCB200 100%)',
  'linear-gradient(135deg, #34C759 0%, #28A745 50%, #1E8C3A 100%)',
  'linear-gradient(135deg, #FF6B6B 0%, #E55555 50%, #CC4444 100%)',
  'linear-gradient(135deg, #8E44AD 0%, #7D3C98 50%, #6C3483 100%)',
  'linear-gradient(135deg, #2C3E50 0%, #34495E 50%, #1C2833 100%)',
];

type View = 'cards' | 'list' | 'add' | 'edit' | 'addCard';

export default function AccountPage() {
  const [view, setView] = useState<View>('cards');
  const { cards: contextCards, refresh: refreshCards } = useCards();
  const [currentCardIdx, setCurrentCardIdx] = useState(0);
  const [txList, setTxList] = useState<TransactionListItem[]>([]);
  const { petNames } = usePets();
  const { categoryNames } = useCategories();
  const { showToast } = useToast();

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
      showToast('거래내역을 불러오지 못했어요');
      setTxList([]);
    }
  }, []);

  useEffect(() => {
    if (cards.length > 0) loadTransactions(cards[0].id);
  }, [contextCards.length]);

  const [selectedDate, setSelectedDate] = useState<string | undefined>();
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);
  const [selectedTxItem, setSelectedTxItem] = useState<TransactionListItem | null>(null);
  const [addFormAmount, setAddFormAmount] = useState(0);
  const [detailData, setDetailData] = useState<TransactionDetailData | null>(null);
  const [deleteMode, setDeleteMode] = useState(false);

  const isAddSlot = currentCardIdx >= cards.length;
  const card = isAddSlot ? null : cards[currentCardIdx];

  // Build txByDate for list view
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

  const handleDeleteCard = (idx: number) => {
    if (currentCardIdx >= cards.length - 1) setCurrentCardIdx(Math.max(0, cards.length - 2));
    if (cards.length <= 1) setDeleteMode(false);
  };

  const handleAddCard = async (data: { bankName: string; cardNumber: string; cvc: string }) => {
    if (!data.cardNumber.trim() || !data.cvc.trim()) return;
    try {
      // 숫자만 추출 후 하이픈 형식으로 변환: 1234-5678-9012-3456
      const digits = data.cardNumber.replace(/\D/g, '');
      const cardNo = digits.replace(/(\d{4})(?=\d)/g, '$1-');
      console.log('[카드 등록 요청]', { cardNo, cvc: data.cvc });
      await registerCard({ cardNo, cvc: data.cvc });
      await refreshCards();
      setCurrentCardIdx(cards.length);
      setView('cards');
    } catch (err) {
      console.error('[카드 등록 실패]', err);
      showToast('카드 등록에 실패했어요. 카드 정보를 확인해주세요');
    }
  };

  const buildSaveRequest = (items: { what: string; whom?: string[]; amount: number }[]): TransactionDetailsRequest => ({
    classifications: items.map(item => ({
      categoryId: categoryNames.indexOf(item.what) + 1 || 99,
      amount: item.amount,
      memo: '',
      petAllocations: (item.whom || []).map((petName, i) => ({
        petId: i + 1,
        allocatedAmount: Math.floor(item.amount / (item.whom?.length || 1)),
      })),
    })),
  });

  // --- View routing ---

  if (view === 'cards') {
    return (
      <CardSwiper
        cards={cards}
        currentCardIdx={currentCardIdx}
        onChangeCard={setCurrentCardIdx}
        deleteMode={deleteMode}
        onToggleDeleteMode={() => setDeleteMode(!deleteMode)}
        onDeleteCard={handleDeleteCard}
        onCardClick={async (c) => { await loadTransactions(c.id); setView('list'); }}
        onAddCardClick={() => setView('addCard')}
      />
    );
  }

  if (view === 'addCard') {
    return (
      <CardRegisterFlow
        gradientIndex={cards.length}
        onRegister={(data) => { handleAddCard({ bankName: data.bankName, cardNumber: data.cardNumber, cvc: data.cvc }); }}
        onCancel={() => setView('cards')}
      />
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
              try { await saveTransactionDetails(Number(selectedTxId), buildSaveRequest(data.items || [])); }
              catch (err) { console.error('[분류 저장 실패]', err); }
            }
            setSelectedTxId(null); setSelectedTxItem(null);
            if (card) loadTransactions(card.id);
            setView('list');
          }}
          onCancel={() => { setSelectedTxId(null); setSelectedTxItem(null); setView('list'); }}
        />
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
              try { await updateTransactionDetails(Number(selectedTxId), buildSaveRequest(data.items || [])); }
              catch (err) { console.error('[분류 수정 실패]', err); }
            }
            setSelectedTxId(null); setSelectedTxItem(null); setDetailData(null);
            if (card) loadTransactions(card.id);
            setView('list');
          }}
          onCancel={() => { setSelectedTxId(null); setSelectedTxItem(null); setDetailData(null); setView('list'); }}
        />
      </div>
    );
  }

  if (!card) return null;

  return (
    <AccountTransactionList
      card={card}
      txByDate={txByDate}
      petNames={petNames}
      onBack={() => setView('cards')}
      onTxClick={handleTxClick}
      onRefresh={() => loadTransactions(card.id)}
    />
  );
}
