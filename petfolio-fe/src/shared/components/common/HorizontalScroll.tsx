import React from 'react';
import type { HorizontalScrollGapSize, HorizontalScrollPaddingSize, HorizontalScrollProps } from './types';

type GapSize = HorizontalScrollGapSize;
type PaddingSize = HorizontalScrollPaddingSize;

const GAP_MAP: Record<GapSize, string> = {
  none: '0', xsmall: '0.25em', small: '0.5em', medium: '1em', large: '1.5em', xlarge: '2em',
};

const PADDING_MAP: Record<PaddingSize, string> = {
  none: '0', small: '1em', medium: '1.5em', large: '2em',
};

// ==========================================
// 4. 메인 HorizontalScroll 컴포넌트
// ==========================================

/**
 * HorizontalScroll
 *
 * 자식 요소들을 가로 방향으로 배치하고 스크롤 가능하게 만드는
 * 공유 UI 시스템의 레이아웃 컴포넌트입니다.
 *
 * Tab.tsx가 사용하는 수평 스크롤 + 스크롤바 숨김 패턴을
 * 범용 컨테이너로 확장했습니다.
 *
 * @example
 * // 카드 가로 스크롤 목록
 * <HorizontalScroll gap="medium" paddingHorizontal="medium">
 *   <Card />
 *   <Card />
 *   <Card />
 * </HorizontalScroll>
 *
 * @example
 * // 스냅 스크롤 (캐러셀)
 * <HorizontalScroll gap="small" snap>
 *   <Card />
 *   <Card />
 * </HorizontalScroll>
 */
export const HorizontalScroll: React.FC<HorizontalScrollProps> = ({
  children,
  gap              = 'medium',
  paddingHorizontal = 'none',
  paddingVertical   = 'none',
  showScrollbar    = false,
  snap             = false,
  htmlStyle,
  className        = '',
}) => {

  const containerStyle: React.CSSProperties = {
    // ---- 기본 Flex 레이아웃 ----
    display:    'flex',
    flexDirection: 'row',

    // 줄바꿈 없이 한 줄로 유지
    flexWrap:   'nowrap',

    // 아이템간 간격
    gap: GAP_MAP[gap],

    // ---- 수평 스크롤 ----
    // Tab.tsx와 동일하게 overflow-x: auto로 처리합니다.
    overflowX:  'auto',
    overflowY:  'hidden',

    // 아이템이 컨테이너보다 짧아도 줄어들지 않도록
    alignItems: 'stretch',

    // ---- 패딩 ----
    paddingLeft:   PADDING_MAP[paddingHorizontal],
    paddingRight:  PADDING_MAP[paddingHorizontal],
    paddingTop:    PADDING_MAP[paddingVertical],
    paddingBottom: PADDING_MAP[paddingVertical],

    // ---- 스크롤바 숨김 ----
    // Tab.tsx와 동일한 방식: IE/Edge(ms), Firefox(scrollbarWidth) 대응
    // Webkit(Chrome/Safari)은 className 'hide-scrollbar'로 처리합니다.
    ...(!showScrollbar && {
      msOverflowStyle: 'none',    // IE / Edge
      scrollbarWidth:  'none',    // Firefox
    } as React.CSSProperties),

    // ---- 스냅 스크롤 ----
    // snap={true}이면 아이템 단위로 딱딱 끊어서 스크롤됩니다.
    scrollSnapType: snap ? 'x mandatory' : undefined,

    boxSizing: 'border-box',

    // 사용자 인라인 스타일로 덮어쓰기 (최고 우선순위)
    ...htmlStyle,
  };

  return (
    <>
      {/* Webkit 계열(Chrome, Safari) 스크롤바 숨김 */}
      {!showScrollbar && (
        <style>{`
          .horizontal-scroll::-webkit-scrollbar {
            display: none;
          }
        `}</style>
      )}

      <div
        style={containerStyle}
        className={`horizontal-scroll ${className}`.trim()}
      >
        {/*
          snap={true}일 경우, 자식 요소(슬라이드)에 snap 기준점을 적용합니다.
          React.Children.map으로 각 child를 래핑해 scroll-snap-align을 부여합니다.
        */}
        {snap
          ? React.Children.map(children, (child) => (
              <div
                style={{
                  scrollSnapAlign: 'start',
                  flexShrink: 0,
                }}
              >
                {child}
              </div>
            ))
          : children
        }
      </div>
    </>
  );
};

HorizontalScroll.displayName = 'HorizontalScroll';
export default HorizontalScroll;
