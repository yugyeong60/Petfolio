import React, { useEffect, useRef } from 'react';
import { adaptive, colors, ui } from '@/shared/styles/colors';
import { Badge } from '@/shared/components/common/Badge';
import { Border } from '@/shared/components/common/Border';
import { Paragraph } from '@/shared/components/common/Paragraph';

// ==========================================
// 1. TypeScript 인터페이스 정의
// ==========================================

/**
 * 개별 거래 내역 데이터 구조
 * ListRow.tsx의 prop 패턴에 맞춰 필드명을 설계했습니다.
 */
export interface Transaction {
  /** 거래 고유 ID */
  id: string;
  /** 거래 날짜 (ISO 형식 또는 'YYYY-MM-DD 권장) */
  date: string;
  /** 가게/상호명 */
  store: string;
  /** 지출 금액 (양수) */
  amount: number;
  /** 카테고리 레이블 */
  category: string;
  /** 거래 시각 (예: '14:30') */
  time: string;
  /** 반려동물 관련 지출 여부 */
  isPet: boolean;
  /** 관련 반려동물 이름 목록 */
  pets: string[];
}

/**
 * 날짜별 그룹핑된 거래 데이터 구조
 */
export interface TransactionGroup {
  /** 헤더에 표시할 날짜 문자열 (예: '12.01') */
  dateLabel: string;
  /** 해당 날짜의 거래 목록 */
  transactions: Transaction[];
}

/**
 * TransactionGroupList 컴포넌트 Props
 */
export interface TransactionGroupListProps {
  /**
   * 거래 목록 데이터.
   * 플랫 배열(Transaction[])을 전달하면 date 기준으로 자동 그룹핑됩니다.
   * 이미 그룹핑된 배열(TransactionGroup[])을 직접 전달할 수도 있습니다.
   */
  data: Transaction[] | TransactionGroup[];

  /**
   * 데이터가 없을 때 보여줄 메시지 (@default '거래 내역이 없습니다')
   */
  emptyMessage?: string;

  /**
   * 입장 애니메이션 사용 여부 (@default true)
   * motion/react 미설치 환경이므로 CSS @keyframes + animationDelay로 구현합니다.
   */
  animated?: boolean;

  /** 추가 인라인 스타일 */
  htmlStyle?: React.CSSProperties;

  /** 추가 className */
  className?: string;
}

// ==========================================
// 2. 헬퍼 함수
// ==========================================

/**
 * Transaction[] 인지 TransactionGroup[] 인지 판별하는 타입 가드.
 * 첫 번째 원소에 'dateLabel' 필드가 있으면 이미 그룹핑된 것으로 간주합니다.
 */
const isGrouped = (
  data: Transaction[] | TransactionGroup[]
): data is TransactionGroup[] =>
  data.length > 0 && 'dateLabel' in data[0];

/**
 * ISO 날짜 문자열을 'MM.DD' 형식으로 변환합니다.
 * 예: '2024-12-01' → '12.01'
 */
const toDateLabel = (dateStr: string): string => {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr; // 파싱 실패 시 원본 반환
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${mm}.${dd}`;
};

/**
 * Transaction[]을 날짜 기준으로 그룹핑합니다.
 * 날짜 오름차순 → 같은 날짜끼리 묶음.
 */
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

/**
 * 금액을 한국 원화 형식으로 포맷합니다.
 * 예: 50000 → '-50,000원'
 */
const formatAmount = (amount: number): string =>
  `-${new Intl.NumberFormat('ko-KR').format(amount)}원`;

// ==========================================
// 3. 서브 컴포넌트: 거래 행(Row)
// ==========================================

/**
 * TransactionRow
 *
 * 개별 거래 항목을 ListRow.tsx의 3단 레이아웃으로 렌더링합니다.
 *   [좌: 아이콘] [중앙: 상호/시간·뱃지] [우: 금액]
 *
 * motion/react 미설치로 인해 CSS animationDelay를 통한
 * staggered 입장 애니메이션을 적용합니다.
 */
interface TransactionRowProps {
  transaction: Transaction;
  index: number;         // stagger delay 계산용
  animated: boolean;
}

const TransactionRow: React.FC<TransactionRowProps> = ({
  transaction,
  index,
  animated,
}) => {
  const { store, amount, category, time, isPet, pets } = transaction;

  // ---- staggered 지연 시간 계산 ----
  // motion/react의 staggerChildren과 동일한 효과를
  // animationDelay 로 구현합니다. (index * 60ms)
  const delay = animated ? `${index * 0.06}s` : '0s';

  // ---- 아이콘 배경색 ----
  // 반려동물 관련 지출: colors.blue100 (≒ var(--app-primary-light))
  // 일반 지출: adaptive.grey100
  const iconBg = isPet ? colors.blue100 : adaptive.grey100;
  const iconColor = isPet ? colors.blue500 : adaptive.grey400;

  return (
    <div
      style={{
        display:    'flex',
        alignItems: 'center',
        padding:    '0.875em 1.5em',    // ListRow의 기본 패딩
        gap:        '0.75em',
        background: colors.white,
        // ---- 입장 애니메이션: fade-in + slide-up ----
        animation: animated
          ? `txFadeSlide 0.35s ease both`
          : 'none',
        animationDelay: delay,
        opacity: animated ? 0 : 1,      // 초기 숨김 → 애니메이션 후 표시
      }}
    >
      {/* ---- 좌측: 아이콘 ---- */}
      <div
        style={{
          width:           '2.5em',
          height:          '2.5em',
          borderRadius:    '50%',
          backgroundColor: iconBg,
          display:         'flex',
          alignItems:      'center',
          justifyContent:  'center',
          flexShrink:      0,
          color:           iconColor,
        }}
        aria-hidden
      >
        {isPet ? (
          // 반려동물 아이콘 (발바닥) — Assets.tsx의 SvgFrame 패턴
          <svg
            width="1.25em"
            height="1.25em"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* 발바닥 도형 */}
            <ellipse cx="12" cy="17" rx="4" ry="3" />
            <ellipse cx="7.5" cy="11.5" rx="1.5" ry="2" />
            <ellipse cx="16.5" cy="11.5" rx="1.5" ry="2" />
            <ellipse cx="9.5" cy="7.5" rx="1.5" ry="2" />
            <ellipse cx="14.5" cy="7.5" rx="1.5" ry="2" />
          </svg>
        ) : (
          // 일반 영수증 아이콘
          <svg
            width="1.25em"
            height="1.25em"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4 4v16l4-2 4 2 4-2 4 2V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2z" />
            <line x1="8" y1="10" x2="16" y2="10" />
            <line x1="8" y1="14" x2="12" y2="14" />
          </svg>
        )}
      </div>

      {/* ---- 중앙: 상호명 + 시간/카테고리 뱃지 ---- */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {/* 상호명 */}
        <Paragraph typography="t5" fontWeight="medium" color={adaptive.grey800}>
          <Paragraph.Text
            style={{
              overflow:     'hidden',
              textOverflow: 'ellipsis',
              whiteSpace:   'nowrap',
            }}
          >
            {store}
          </Paragraph.Text>
        </Paragraph>

        {/* 시간 + 카테고리 뱃지 + 반려동물 뱃지 */}
        <div
          style={{
            display:    'flex',
            alignItems: 'center',
            gap:        '0.375em',
            marginTop:  '0.25em',
            flexWrap:   'wrap',
          }}
        >
          {/* 시간 — Nunito 폰트 (핀테크 숫자 일관성) */}
          <span
            style={{
              fontFamily: "'Nunito', 'Noto Sans KR', sans-serif",
              fontSize:   '0.75em',
              color:      adaptive.grey500,
              fontWeight: 400,
            }}
          >
            {time}
          </span>

          {/* 카테고리 뱃지 */}
          <Badge color="grey" size="small">
            {category}
          </Badge>

          {/* 반려동물 이름 뱃지 (isPet이 true이고 pets 배열이 있을 경우) */}
          {isPet &&
            pets.slice(0, 2).map((pet) => (
              <Badge key={pet} color="blue" size="small">
                {pet}
              </Badge>
            ))}
        </div>
      </div>

      {/* ---- 우측: 금액 ---- */}
      <span
        style={{
          fontFamily: "'Nunito', 'Noto Sans KR', sans-serif",
          fontSize:   '0.9375em',  // t5 기준
          fontWeight: 600,
          color:      adaptive.grey800,
          flexShrink: 0,
          whiteSpace: 'nowrap',
        }}
      >
        {formatAmount(amount)}
      </span>
    </div>
  );
};

// ==========================================
// 4. 서브 컴포넌트: 날짜 헤더(DateHeader)
// ==========================================

/**
 * DateHeader
 *
 * ListHeader.tsx의 날짜 헤더 스타일을 따릅니다.
 * 날짜(MM.DD)를 좌측에 표시하는 섹션 구분 헤더입니다.
 */
interface DateHeaderProps {
  label: string;
}

const DateHeader: React.FC<DateHeaderProps> = ({ label }) => (
  <div
    style={{
      padding:         '0.625em 1.5em',  // ListHeader의 패딩
      backgroundColor: adaptive.grey50,
    }}
  >
    <Paragraph typography="t6" fontWeight="semibold" color={adaptive.grey600}>
      <Paragraph.Text
        style={{
          fontFamily: "'Nunito', 'Noto Sans KR', sans-serif",
          letterSpacing: '0.03em',
        }}
      >
        {label}
      </Paragraph.Text>
    </Paragraph>
  </div>
);

// ==========================================
// 5. 메인 컴포넌트: TransactionGroupList
// ==========================================

/**
 * TransactionGroupList
 *
 * 날짜별로 그룹핑된 반려동물 관련 지출 내역을 표시하는 리스트 컴포넌트입니다.
 *
 * - 플랫 Transaction[]을 넣으면 자동 날짜 그룹핑
 * - 이미 그룹핑된 TransactionGroup[]을 넣으면 그대로 렌더링
 * - 각 날짜 그룹은 DateHeader + TransactionRow + Border로 구성
 * - 입장 애니메이션: CSS @keyframes 기반 staggered fade-in + slide-up
 *
 * @example
 * <TransactionGroupList
 *   data={[
 *     { id: '1', date: '2024-12-01', store: '포포 동물병원', amount: 30000,
 *       category: '의료', time: '14:30', isPet: true, pets: ['루나'] },
 *     { id: '2', date: '2024-12-01', store: '이마트', amount: 12000,
 *       category: '사료', time: '18:00', isPet: true, pets: ['루나', '코코'] },
 *   ]}
 * />
 */
export const TransactionGroupList: React.FC<TransactionGroupListProps> = ({
  data,
  emptyMessage = '거래 내역이 없습니다',
  animated     = true,
  htmlStyle,
  className    = '',
}) => {
  // ---- 데이터 정규화 ----
  // TransactionGroup[] 또는 Transaction[]를 통일된 TransactionGroup[]으로 변환
  const groups: TransactionGroup[] =
    data.length === 0
      ? []
      : isGrouped(data)
      ? data
      : groupByDate(data as Transaction[]);

  // ---- 빈 상태 처리 ----
  if (groups.length === 0) {
    return (
      <div
        style={{
          padding:   '3em 1.5em',
          textAlign: 'center',
          ...htmlStyle,
        }}
        className={className}
      >
        <Paragraph typography="t5" color={adaptive.grey400} textAlign="center">
          <Paragraph.Text>{emptyMessage}</Paragraph.Text>
        </Paragraph>
      </div>
    );
  }

  // ---- 전체 행 인덱스 카운터 (stagger delay 계산용) ----
  let rowIndex = 0;

  return (
    <>
      {/* staggered fade-in + slide-up 애니메이션 keyframes */}
      {animated && (
        <style>{`
          @keyframes txFadeSlide {
            from {
              opacity:   0;
              transform: translateY(0.75em);
            }
            to {
              opacity:   1;
              transform: translateY(0);
            }
          }
        `}</style>
      )}

      <div
        style={{
          backgroundColor: colors.white,
          ...htmlStyle,
        }}
        className={className}
      >
        {groups.map((group, groupIdx) => (
          <div key={group.dateLabel + groupIdx}>
            {/* ---- 날짜 헤더 ---- */}
            <DateHeader label={group.dateLabel} />

            {/* ---- 거래 행 목록 ---- */}
            {group.transactions.map((tx, txIdx) => {
              const currentIndex = rowIndex++;
              return (
                <React.Fragment key={tx.id}>
                  <TransactionRow
                    transaction={tx}
                    index={currentIndex}
                    animated={animated}
                  />
                  {/* Border.tsx: 마지막 항목 이전에만 구분선 표시 */}
                  {txIdx < group.transactions.length - 1 && (
                    <Border variant="padding24" />
                  )}
                </React.Fragment>
              );
            })}

            {/* 그룹 간 구분선 (마지막 그룹 제외) */}
            {groupIdx < groups.length - 1 && (
              <Border variant="height16" />
            )}
          </div>
        ))}
      </div>
    </>
  );
};

TransactionGroupList.displayName = 'TransactionGroupList';
export default TransactionGroupList;
