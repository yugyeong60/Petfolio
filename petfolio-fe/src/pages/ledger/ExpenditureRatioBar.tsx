import React, { useEffect, useRef, useState } from 'react';
import { adaptive } from '@/shared/styles/colors';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';

// ==========================================
// 1. 타입 및 보조 인터페이스 정의
// ==========================================

/**
 * 각 지출 카테고리의 데이터 구조
 * 색상은 hex 문자열로 전달합니다. (예: '#FF5733')
 */
export interface RatioItem {
  /** 카테고리 이름 */
  label: string;
  /** 해당 카테고리의 금액 */
  amount: number;
  /** 카테고리 대표 색상 (hex 문자열) */
  color: string;
}

/**
 * ExpenditureRatioBar 컴포넌트 Props
 */
export interface ExpenditureRatioBarProps {
  /** 지출 카테고리 목록 */
  items: RatioItem[];

  /**
   * 총 지출 금액.
   * 전달하지 않으면 items의 amount 합계를 자동 계산합니다.
   */
  totalAmount?: number;

  /**
   * 범례(Legend) 표시 여부 (@default true)
   */
  showLegend?: boolean;

  /**
   * 막대 높이 (CSS 값, @default '1.5em')
   */
  barHeight?: string;

  /**
   * 막대 모서리 둥글기 (@default '9999px')
   */
  barRadius?: string;

  /** 추가 인라인 스타일 */
  htmlStyle?: React.CSSProperties;

  /** 추가 className */
  className?: string;
}

// ==========================================
// 2. 헬퍼 함수
// ==========================================

/**
 * hex 색상 + 불투명도 접미사를 조합하여 배경색을 반환합니다.
 * 20% 불투명도에 해당하는 hex 접미사는 '33'입니다.
 *
 * @param hex  '#FF5733' 형태의 hex 문자열
 * @param suffix  '33' = 20% / '4D' = 30% / '80' = 50%
 */
const withOpacity = (hex: string, suffix: string = '33'): string =>
  `${hex}${suffix}`;

/**
 * 금액을 한국 원화 형식으로 포맷합니다.
 * Intl.NumberFormat을 사용해 로케일에 맞게 처리합니다.
 */
const formatAmount = (amount: number): string =>
  new Intl.NumberFormat('ko-KR').format(amount);

// ==========================================
// 3. 메인 컴포넌트
// ==========================================

/**
 * ExpenditureRatioBar
 *
 * 카테고리별 지출 비율을 가로 막대(horizontal bar) 형태로 시각화합니다.
 * 각 세그먼트는 카테고리 색상의 20% 불투명도 배경을 가지며,
 * 세그먼트 경계에는 동일 색상의 구분선이 표시됩니다.
 *
 * 컴포넌트 마운트 시 너비가 0 → 실제 비율로 확장되는 애니메이션이 적용됩니다.
 * (motion/react 미설치로 인해 CSS @keyframes + useEffect 방식으로 구현)
 *
 * @example
 * <ExpenditureRatioBar
 *   items={[
 *     { label: '사료', amount: 30000, color: '#FF6B6B' },
 *     { label: '병원', amount: 50000, color: '#4ECDC4' },
 *     { label: '장난감', amount: 20000, color: '#95D44A' },
 *   ]}
 * />
 */
export const ExpenditureRatioBar: React.FC<ExpenditureRatioBarProps> = ({
  items,
  totalAmount,
  showLegend  = true,
  barHeight   = '1.5em',
  barRadius   = '9999px',
  htmlStyle,
  className   = '',
}) => {
  // ---- 마운트 애니메이션 트리거 ----
  // ListRow의 effect 상태 패턴과 동일하게,
  // 마운트 직후 false → true 전환으로 CSS transition을 발동시킵니다.
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // 한 프레임 뒤에 mounted를 true로 바꿔
    // width: 0 → 실제 퍼센트 값으로의 CSS transition이 자연스럽게 일어나도록 합니다.
    const raf = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // ---- 총액 계산 ----
  // totalAmount props가 없으면 items의 amount 합계를 계산합니다.
  const total =
    totalAmount ?? items.reduce((sum, item) => sum + item.amount, 0);

  // ---- 총액이 0인 엣지 케이스 처리 ----
  if (total === 0) {
    return (
      <Box htmlStyle={htmlStyle} className={className}>
        <div
          style={{
            height:          barHeight,
            borderRadius:    barRadius,
            backgroundColor: adaptive.grey200,
            width:           '100%',
          }}
        />
        <Paragraph typography="t6" textAlign="center" color={adaptive.grey400}>
          <Paragraph.Text>지출 내역이 없습니다</Paragraph.Text>
        </Paragraph>
      </Box>
    );
  }

  // ---- 각 아이템의 비율(%) 계산 ----
  const ratioPercents = items.map((item) =>
    Math.max(0, (item.amount / total) * 100)
  );

  return (
    <>
      <style>{`
        @keyframes barSegmentGrow {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>

      <Box htmlStyle={htmlStyle} className={className} gap="small">
        {/* ---- 비율 막대 (Horizontal Bar) ---- */}
        <div
          style={{
            display:       'flex',
            flexDirection: 'row',
            width:         '100%',
            height:        barHeight,
            borderRadius:  barRadius,
            overflow:      'hidden',
            backgroundColor: adaptive.grey100,
          }}
        >
          {items.map((item, index) => {
            const widthPercent = ratioPercents[index];
            if (widthPercent <= 0) return null;

            return (
              <div
                key={item.label + index}
                title={`${item.label}: ${formatAmount(item.amount)}원 (${widthPercent.toFixed(1)}%)`}
                style={{
                  // 마운트 전은 width 0, 마운트 후는 실제 비율로 전환
                  width:           mounted ? `${widthPercent}%` : '0%',
                  height:          '100%',
                  backgroundColor: withOpacity(item.color),    // 20% 불투명도 배경
                  // 세그먼트 좌측(첫 번째 제외)에 카테고리 색 구분선
                  borderLeft:      index > 0
                    ? `0.125em solid ${item.color}`            // 2px 구분선
                    : 'none',
                  // 너비 변화 시 부드러운 트랜지션
                  transition:      `width ${0.5 + index * 0.08}s cubic-bezier(0.4, 0, 0.2, 1)`,
                  flexShrink:      0,
                  position:        'relative',
                  overflow:        'hidden',
                }}
              >
                {/* 세그먼트 내부 진한 선 (카테고리 색 그대로, 60% 불투명도) */}
                <div
                  style={{
                    position:        'absolute',
                    inset:           0,
                    borderRight:     index < items.length - 1
                      ? `0.0625em solid ${withOpacity(item.color, 'AA')}`
                      : 'none',
                  }}
                />
              </div>
            );
          })}
        </div>

        {/* ---- 범례 (Legend) ---- */}
        {showLegend && (
          <Box
            direction="row"
            wrap
            gap="medium"
            htmlStyle={{ marginTop: '0.5em' }}
          >
            {items.map((item, index) => {
              const percent = ratioPercents[index];
              if (percent <= 0) return null;

              return (
                <Box
                  key={item.label + index}
                  direction="row"
                  alignItems="center"
                  htmlStyle={{ gap: '0.375em' }}    // 6px
                >
                  {/* 카테고리 색 원형 인디케이터 */}
                  <div
                    style={{
                      width:           '0.625em',    // 10px
                      height:          '0.625em',    // 10px
                      borderRadius:    '50%',
                      backgroundColor: item.color,
                      flexShrink:      0,
                    }}
                  />

                  {/* 카테고리 이름 */}
                  <Paragraph typography="t7" color={adaptive.grey600}>
                    <Paragraph.Text fontWeight="medium">{item.label}</Paragraph.Text>
                  </Paragraph>

                  {/* 비율 (Nunito 폰트 적용) */}
                  <Paragraph typography="t7" color={adaptive.grey500}>
                    <Paragraph.Text
                      style={{
                        fontFamily: "'Nunito', 'Noto Sans KR', sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      {percent.toFixed(1)}%
                    </Paragraph.Text>
                  </Paragraph>
                </Box>
              );
            })}
          </Box>
        )}
      </Box>
    </>
  );
};

ExpenditureRatioBar.displayName = 'ExpenditureRatioBar';
export default ExpenditureRatioBar;
