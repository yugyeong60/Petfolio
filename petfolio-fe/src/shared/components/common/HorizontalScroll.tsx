import React from 'react';

// ==========================================
// 1. 타입 정의
// ==========================================

/**
 * 아이템 사이 가로 간격 크기 단계
 * Box / ListRow 컴포넌트의 SPACING_MAP과 동일한 토큰 체계를 사용합니다.
 */
type GapSize = 'none' | 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge';

/**
 * 컨테이너 좌우 패딩 크기 단계
 * ListRow의 HORIZONTAL_PADDING_MAP과 동일한 토큰 체계를 사용합니다.
 */
type PaddingSize = 'none' | 'small' | 'medium' | 'large';

// ==========================================
// 2. 상수: em 단위 매핑 테이블
// ==========================================

/**
 * GapSize → em 값 매핑
 * Box의 SPACING_MAP과 완전히 동일한 기준(16px 베이스)입니다.
 */
const GAP_MAP: Record<GapSize, string> = {
  none:   '0',
  xsmall: '0.25em',  // 4px
  small:  '0.5em',   // 8px
  medium: '1em',     // 16px
  large:  '1.5em',   // 24px
  xlarge: '2em',     // 32px
};

/**
 * PaddingSize → em 값 매핑
 * ListRow의 HORIZONTAL_PADDING_MAP을 기준으로 확장했습니다.
 */
const PADDING_MAP: Record<PaddingSize, string> = {
  none:   '0',
  small:  '1em',     // 16px
  medium: '1.5em',   // 24px
  large:  '2em',     // 32px
};

// ==========================================
// 3. 인터페이스 정의
// ==========================================

/**
 * HorizontalScroll 컴포넌트 Props
 *
 * 자식 요소들을 가로로 나열하고 스크롤할 수 있도록 감싸는 컨테이너입니다.
 * 내부 아이템은 flex-row로 배치되며 스크롤바는 기본적으로 숨깁니다.
 */
export interface HorizontalScrollProps {
  /** 가로로 나열할 콘텐츠 */
  children: React.ReactNode;

  /**
   * 아이템 사이 간격 (@default 'medium')
   */
  gap?: GapSize;

  /**
   * 컨테이너 좌우 안쪽 여백 (@default 'none')
   * 카드 목록을 화면 가장자리에서 띄울 때 사용합니다.
   */
  paddingHorizontal?: PaddingSize;

  /**
   * 컨테이너 상하 안쪽 여백 (@default 'none')
   * 카드 그림자가 잘리지 않도록 살짝 공간을 줄 때 사용합니다.
   */
  paddingVertical?: PaddingSize;

  /**
   * 스크롤바 표시 여부 (@default false)
   * false일 경우 시각적 스크롤바를 숨기고 터치/트랙패드 스크롤만 허용합니다.
   * Tab 컴포넌트의 hide-scrollbar 패턴을 동일하게 사용합니다.
   */
  showScrollbar?: boolean;

  /**
   * 스냅 스크롤 사용 여부 (@default false)
   * true일 경우 아이템 단위로 딱딱 끊어지는 스크롤 동작을 적용합니다.
   * 카드 캐러셀처럼 한 장씩 넘기는 UI에 적합합니다.
   */
  snap?: boolean;

  /** 추가 인라인 스타일 */
  htmlStyle?: React.CSSProperties;

  /** 추가 className */
  className?: string;
}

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
