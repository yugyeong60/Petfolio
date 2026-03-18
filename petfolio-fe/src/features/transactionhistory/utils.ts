import type { Transaction, TransactionGroup } from './types';

/**
 * Transaction[] 인지 TransactionGroup[] 인지 판별하는 타입 가드.
 */
export const isGrouped = (
  data: Transaction[] | TransactionGroup[]
): data is TransactionGroup[] =>
  data.length > 0 && 'dateLabel' in data[0];

/**
 * ISO 날짜 문자열을 'MM.DD' 형식으로 변환합니다.
 */
export const toDateLabel = (dateStr: string): string => {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${mm}.${dd}`;
};

/**
 * Transaction[]을 날짜 기준으로 그룹핑합니다.
 */
export const groupByDate = (transactions: Transaction[]): TransactionGroup[] => {
  const map = new Map<string, Transaction[]>();
  for (const tx of transactions) {
    const label = toDateLabel(tx.date);
    if (!map.has(label)) map.set(label, []);
    map.get(label)!.push(tx);
  }
  return Array.from(map.entries()).map(([dateLabel, txs]) => ({
    dateLabel,
    transactions: txs,
  }));
};

/**
 * 금액을 한국 원화 형식으로 포맷합니다.
 */
export const formatAmount = (amount: number): string =>
  `-${new Intl.NumberFormat('ko-KR').format(amount)}원`;
