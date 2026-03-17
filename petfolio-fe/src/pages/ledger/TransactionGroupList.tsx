import React, { useState } from 'react';
import { adaptive, colors } from '@/shared/styles/colors';
import { Badge } from '@/shared/components/common/Badge';
import { Border } from '@/shared/components/common/Border';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { Button } from '@/shared/components/common/Button';

// ==========================================
// 1. TypeScript 인터페이스 정의
// ==========================================

export interface Transaction {
  id: string;
  date: string;       // 'YYYY-MM-DD' 권장
  store: string;      // 가게/상호명
  amount: number;     // 지출 금액 (양수)
  category: string;   // 카테고리 레이블
  time: string;       // 거래 시각 (예: '14:30')
  isPet: boolean;     // 반려동물 관련 지출 여부
  pets: string[];     // 관련 반려동물 이름 목록
}

export interface TransactionGroup {
  dateLabel: string;
  transactions: Transaction[];
}

export type TxFilter = '전체' | '펫 사용' | '일반 사용';

export interface TransactionGroupListProps {
  data: Transaction[] | TransactionGroup[];
  showFilter?: boolean;
  emptyMessage?: string;
  animated?: boolean;
  htmlStyle?: React.CSSProperties;
  className?: string;
}

// ==========================================
// 2. 헬퍼 함수
// ==========================================

const isGrouped = (
  data: Transaction[] | TransactionGroup[]
): data is TransactionGroup[] =>
  data.length > 0 && 'dateLabel' in data[0];

const toDateLabel = (dateStr: string): string => {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${mm}.${dd}`;
};

const groupByDate = (transactions: Transaction[]): TransactionGroup[] => {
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

const formatAmount = (amount: number): string =>
  `-${new Intl.NumberFormat('ko-KR').format(amount)} 원`;

// ==========================================
// 3. 서브 컴포넌트: 거래 행(Row) - ListRow 적용
// ==========================================

import { ListRow } from '@/shared/components/common/ListRow';
import { ListHeader } from '@/shared/components/common/ListHeader';

interface TransactionRowProps {
  transaction: Transaction;
  index: number;
  animated: boolean;
}

const TransactionRow: React.FC<TransactionRowProps> = ({
  transaction,
  index,
  animated,
}) => {
  const { store, amount, category, time, isPet } = transaction;

  const delay = animated ? `${index * 0.06}s` : '0s';
  const iconBg = isPet ? '#F6F1EC' : adaptive.grey100; // beige
  const iconColor = isPet ? '#C3B9A0' : adaptive.grey400; // brown-gold

  // ---- 좌측 영역(Left): 아이콘 ----
  const iconNode = (
    <div
      style={{
        width: '50px',
        height: '50px',
        borderRadius: '50%',
        backgroundColor: iconBg,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: iconColor,
        animation: animated ? `txFadeSlide 0.35s ease both` : 'none',
        animationDelay: delay,
      }}
      aria-hidden
    >
      {isPet ? (
        <svg width="24px" height="24px" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <rect width="14" height="18" x="5" y="3" rx="2" strokeWidth="1.5" />
          <path d="M12 9v6M10 10.5c0-.83.67-1.5 1.5-1.5h1c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-1c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5h1c.83 0 1.5-.67 1.5-1.5" strokeWidth="1.5" />
        </svg>
      ) : (
        <svg width="24px" height="24px" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="7" y1="17" x2="17" y2="7" />
          <polyline points="7 7 17 7 17 17" />
        </svg>
      )}
    </div>
  );

  // ---- 중앙 영역(Contents): 상호명 + 뱃지 + 정보 ----
  const contentsNode = (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        animation: animated ? `txFadeSlide 0.35s ease both` : 'none',
        animationDelay: delay,
      }}
    >
      {/* 1행: 이름 + 뱃지들 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        <Paragraph typography="t5" fontWeight="bold" color={adaptive.grey800}>
          <Paragraph.Text style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {store}
          </Paragraph.Text>
        </Paragraph>
        {isPet && (
          <span style={{ backgroundColor: '#F6F1EC', color: '#BBAE9A', padding: '2px 6px', borderRadius: '4px', fontSize: '10px', fontWeight: 'bold' }}>
            펫
          </span>
        )}
        <Badge color={isPet ? 'green' : 'grey'} size="xsmall">
          {isPet ? '등록됨' : '추가'}
        </Badge>
      </div>

      {/* 2행: 시간 및 카테고리 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
        <span style={{ fontFamily: "'Nunito', 'Noto Sans KR', sans-serif", fontSize: '0.75em', color: adaptive.grey500, fontWeight: 400 }}>
          {time}
        </span>
        <span style={{ fontSize: '0.75em', color: adaptive.grey400 }}>|</span>
        <span style={{ fontSize: '0.75em', color: adaptive.grey500 }}>
          {category}
        </span>
      </div>
    </div>
  );

  // ---- 우측 영역(Right): 금액 ----
  const rightNode = (
    <span
      style={{
        fontFamily: "'Nunito', 'Noto Sans KR', sans-serif",
        fontSize: '1em',
        fontWeight: 700,
        color: adaptive.grey800,
        whiteSpace: 'nowrap',
        animation: animated ? `txFadeSlide 0.35s ease both` : 'none',
        animationDelay: delay,
      }}
    >
      {formatAmount(amount)}
    </span>
  );

  // ListRow 공통 컴포넌트 호출
  return (
    <ListRow
      left={iconNode}
      contents={contentsNode}
      right={rightNode}
      verticalPadding="large"
      withTouchEffect={true}
      border="none" // DateHeader가 외곽선을 치므로 행간 내부 선은 제거하거나 'indented' 사용 가능 (디자인 사진은 행 사이 선이 없음)
    />
  );
};

// ==========================================
// 4. 서브 컴포넌트: 날짜 헤더(DateHeader) - ListHeader 적용
// ==========================================

interface DateHeaderProps {
  label: string;
}

const DateHeader: React.FC<DateHeaderProps> = ({ label }) => (
  <div style={{ paddingTop: '0.5em' }}>
    <ListHeader
      title={
        <ListHeader.TitleParagraph typography="t4" fontWeight="bold">
          <span style={{ fontFamily: "'Nunito', 'Noto Sans KR', sans-serif", letterSpacing: '0.01em', fontSize: '1.1em' }}>
            {label}
          </span>
        </ListHeader.TitleParagraph>
      }
    />
  </div>
);

// ==========================================
// 5. 메인 컴포넌트: TransactionGroupList
// ==========================================

export const TransactionGroupList: React.FC<TransactionGroupListProps> = ({
  data,
  showFilter   = true,
  emptyMessage = '거래 내역이 없습니다',
  animated     = true,
  htmlStyle,
  className    = '',
}) => {
  const [txFilter, setTxFilter] = useState<TxFilter>('전체');

  const allGroups: TransactionGroup[] =
    data.length === 0 ? [] : isGrouped(data) ? data : groupByDate(data as Transaction[]);

  const groups: TransactionGroup[] = allGroups
    .map((group) => ({
      ...group,
      transactions: group.transactions.filter((tx) => {
        if (txFilter === '펫 사용') return tx.isPet;
        if (txFilter === '일반 사용') return !tx.isPet;
        return true;
      }),
    }))
    .filter((group) => group.transactions.length > 0);

  const FILTERS: TxFilter[] = ['전체', '펫 사용', '일반 사용'];
  let rowIndex = 0;

  return (
    <>
      {animated && (
        <style>{`
          @keyframes txFadeSlide {
            from { opacity: 0; transform: translateY(0.75em); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>
      )}

      {/* 전체 영역을 flex column으로 구성하여, 헤더/필터 버튼은 고정하고 리스트 부분만 스크롤되게 만듭니다. */}
      {/* 부모측 높이가 제한되어 있어야 내부 스크롤(flex-1)이 정상 동작합니다. */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          ...htmlStyle,
        }}
        className={className}
      >
        {showFilter && (
          <div style={{ display: 'flex', gap: '0.5em', padding: '0 1.5em 0.5em 1.5em', flexShrink: 0 }}>
            {FILTERS.map((f) => {
              const isActive = txFilter === f;
              return (
                <Button
                  key={f}
                  size="small"
                  display="inline"
                  // 선택되었을 때는 기본 테마 대신 사진에 맞는 베이지/브라운/그레이 테마를 덮어씌웁니다.
                  variant={isActive ? 'fill' : 'weak'}
                  onClick={() => setTxFilter(f)}
                  htmlStyle={{
                    borderRadius: '999px', // 둥근 알약 형태
                    fontWeight: isActive ? 600 : 400,
                    // 커스텀 색상 테마: 선택 시 베이지/브라운(#D0A980), 미선택 시 회색/투명 테마 적용
                    ...(isActive 
                      ? { backgroundColor: '#D0A980', color: '#FFF' } 
                      : { backgroundColor: 'transparent', color: '#6B7684', border: '1px solid #E5E7EB' }
                    ),
                  }}
                >
                  {f}
                </Button>
              );
            })}
          </div>
        )}

        {groups.length === 0 ? (
          <div style={{ padding: '3em 1.5em', textAlign: 'center', flex: 1 }}>
            <Paragraph typography="t5" color={adaptive.grey400} textAlign="center">
              <Paragraph.Text>{emptyMessage}</Paragraph.Text>
            </Paragraph>
          </div>
        ) : (
          /* 거래 내역 리스트 영역 내부 스크롤 (전체 창 스크롤 방지용) */
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              /* 스크롤바 커스텀 (필요 시) 등을 위해 Webkit 속성이나 thin 등의 속성을 줄 수 있습니다. */
              scrollbarWidth: 'none', /* 파이어폭스 대응 */
              msOverflowStyle: 'none', /* IE/Edge 대응 */
            }}
            className="hidden-scrollbar" /* 글로벌 CSS에 ::-webkit-scrollbar { display: none; } 가 있다고 가정 */
          >
            {groups.map((group, groupIdx) => (
              <div key={group.dateLabel + groupIdx}>
                {group.dateLabel && (
                  <>
                    <DateHeader label={group.dateLabel} />
                    {/* 사진과 같이 DateHeader 밑에만 얇은 라인 추가 (좌우 패딩 포함) */}
                    <div style={{ padding: '0 1.5em' }}>
                       <Border variant="full" />
                    </div>
                  </>
                )}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {group.transactions.map((tx) => {
                    const currentIndex = rowIndex++;
                    return (
                      <React.Fragment key={tx.id}>
                        <TransactionRow transaction={tx} index={currentIndex} animated={animated} />
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

TransactionGroupList.displayName = 'TransactionGroupList';
export default TransactionGroupList;
