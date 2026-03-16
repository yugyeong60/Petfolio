import React from 'react';
import { adaptive } from '@/shared/styles/colors';

// ==========================================
// 1. 타입 정의
// ==========================================

/**
 * 패딩/마진 크기 단계
 * em 단위로 변환되어 반응형을 보장합니다.
 */
type SpacingSize = 'none' | 'xsmall' | 'small' | 'medium' | 'large' | 'xlarge';

/**
 * 모서리 둥글기 단계
 */
type RadiusSize = 'none' | 'small' | 'medium' | 'large' | 'circle';

/**
 * 배경 색상 프리셋
 */
type BoxBackground = 'white' | 'grey' | 'transparent';

/**
 * Flex 정렬 제어 (align-items / justify-content 공통 적용 가능한 값 집합)
 */
type FlexAlign = 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around' | 'stretch';

// ==========================================
// 2. 상수: em 단위 매핑 테이블
// ==========================================

/**
 * SpacingSize → em 값 매핑
 * 16px 기준으로 환산합니다.
 *   none    = 0
 *   xsmall  = 4px  = 0.25em
 *   small   = 8px  = 0.5em
 *   medium  = 16px = 1em
 *   large   = 24px = 1.5em
 *   xlarge  = 32px = 2em
 */
const SPACING_MAP: Record<SpacingSize, string> = {
  none:   '0',
  xsmall: '0.25em',
  small:  '0.5em',
  medium: '1em',
  large:  '1.5em',
  xlarge: '2em',
};

/**
 * RadiusSize → em 값 매핑
 */
const RADIUS_MAP: Record<RadiusSize, string> = {
  none:   '0',
  small:  '0.375em',   // 6px
  medium: '0.75em',    // 12px
  large:  '1em',       // 16px
  circle: '9999px',    // 완전한 원
};

/**
 * BoxBackground → 실제 배경색 값 매핑
 * 디자인 시스템의 `adaptive` 팔레트를 재사용합니다.
 */
const BACKGROUND_MAP: Record<BoxBackground, string> = {
  white:       '#FFFFFF',
  grey:        adaptive.grey100,
  transparent: 'transparent',
};

// ==========================================
// 3. BoxProps 인터페이스 정의
// ==========================================

/**
 * Box 컴포넌트의 Props
 *
 * 스타일 관련 Props는 모두 디자인 시스템 토큰(열거형 문자열)으로 받아
 * 내부에서 실제 CSS 값으로 변환합니다.
 * 세밀한 커스터마이징이 필요한 경우에만 `htmlStyle`/`className`을 사용합니다.
 */
export interface BoxProps {
  /** 컴포넌트 내부에 들어갈 콘텐츠 */
  children?: React.ReactNode;

  // --- 간격 ---
  /** 상하좌우 안쪽 여백 (기본값: 'none') */
  padding?: SpacingSize;
  /** 상하 안쪽 여백 (padding보다 우선순위 높음) */
  paddingVertical?: SpacingSize;
  /** 좌우 안쪽 여백 (padding보다 우선순위 높음) */
  paddingHorizontal?: SpacingSize;

  /** 상하좌우 바깥쪽 여백 (기본값: 'none') */
  margin?: SpacingSize;
  /** 상하 바깥쪽 여백 (margin보다 우선순위 높음) */
  marginVertical?: SpacingSize;
  /** 좌우 바깥쪽 여백 (margin보다 우선순위 높음) */
  marginHorizontal?: SpacingSize;

  // --- 외형 ---
  /** 배경색 프리셋 (기본값: 'transparent') */
  background?: BoxBackground;

  /** 얇은 테두리(1px) 표시 여부 (기본값: false) */
  withBorder?: boolean;

  /** 모서리 둥글기 (기본값: 'none') */
  radius?: RadiusSize;

  // --- 레이아웃 ---
  /** flex 방향 (기본값: 'column') */
  direction?: 'row' | 'column';

  /** align-items 값 */
  alignItems?: FlexAlign;

  /** justify-content 값 */
  justifyContent?: FlexAlign;

  /** flex-wrap 허용 여부 (기본값: false) */
  wrap?: boolean;

  /** flex 자식 간격 */
  gap?: SpacingSize;

  /** 전체 너비를 차지할지 여부 (기본값: false) */
  fullWidth?: boolean;

  // --- 탈출구(Escape Hatch) ---
  /** 추가 인라인 스타일 (직접 CSS 값 입력) */
  htmlStyle?: React.CSSProperties;

  /** 추가 className (Tailwind 또는 커스텀 클래스 적용 시 사용) */
  className?: string;

  // --- 이벤트 ---
  /** 클릭 이벤트 */
  onClick?: React.MouseEventHandler<HTMLDivElement>;

  // --- 접근성 ---
  /** ARIA 역할 */
  role?: React.AriaRole;

  /** 접근성 레이블 */
  'aria-label'?: string;
}

// ==========================================
// 4. Box 메인 컴포넌트
// ==========================================

/**
 * Box
 *
 * 공유 UI 시스템의 범용 레이아웃 컨테이너 컴포넌트입니다.
 * padding, margin, border, background, flexbox 등
 * 자주 쓰이는 레이아웃 속성을 디자인 시스템 토큰으로 추상화해 제공합니다.
 *
 * @example
 * // 기본 사용
 * <Box padding="medium" background="white" radius="medium">
 *   <p>콘텐츠</p>
 * </Box>
 *
 * @example
 * // 수평 flex 카드
 * <Box
 *   direction="row"
 *   alignItems="center"
 *   gap="small"
 *   padding="medium"
 *   background="white"
 *   withBorder
 *   radius="medium"
 * >
 *   <Avatar />
 *   <Text>이름</Text>
 * </Box>
 */
export const Box: React.FC<BoxProps> = ({
  children,

  padding        = 'none',
  paddingVertical,
  paddingHorizontal,

  margin         = 'none',
  marginVertical,
  marginHorizontal,

  background     = 'transparent',
  withBorder     = false,
  radius         = 'none',

  direction      = 'column',
  alignItems,
  justifyContent,
  wrap           = false,
  gap,
  fullWidth      = false,

  htmlStyle,
  className      = '',
  onClick,
  role,
  'aria-label': ariaLabel,
}) => {

  // ---- 패딩 계산 ----
  // paddingVertical / paddingHorizontal이 지정된 경우 개별 적용합니다.
  const paddingTop    = paddingVertical    ? SPACING_MAP[paddingVertical]    : SPACING_MAP[padding];
  const paddingBottom = paddingVertical    ? SPACING_MAP[paddingVertical]    : SPACING_MAP[padding];
  const paddingLeft   = paddingHorizontal  ? SPACING_MAP[paddingHorizontal]  : SPACING_MAP[padding];
  const paddingRight  = paddingHorizontal  ? SPACING_MAP[paddingHorizontal]  : SPACING_MAP[padding];

  // ---- 마진 계산 ----
  const marginTop    = marginVertical    ? SPACING_MAP[marginVertical]    : SPACING_MAP[margin];
  const marginBottom = marginVertical    ? SPACING_MAP[marginVertical]    : SPACING_MAP[margin];
  const marginLeft   = marginHorizontal  ? SPACING_MAP[marginHorizontal]  : SPACING_MAP[margin];
  const marginRight  = marginHorizontal  ? SPACING_MAP[marginHorizontal]  : SPACING_MAP[margin];

  // ---- 최종 스타일 합성 ----
  const containerStyle: React.CSSProperties = {
    // 박스 기본 레이아웃 (항상 flex 컨테이너로 동작)
    display:        'flex',
    flexDirection:  direction,
    flexWrap:       wrap ? 'wrap' : 'nowrap',
    alignItems:     alignItems,
    justifyContent: justifyContent,
    gap:            gap ? SPACING_MAP[gap] : undefined,

    // 크기
    width:          fullWidth ? '100%' : undefined,
    boxSizing:      'border-box',

    // 간격
    paddingTop,
    paddingBottom,
    paddingLeft,
    paddingRight,
    marginTop,
    marginBottom,
    marginLeft,
    marginRight,

    // 외형
    backgroundColor: BACKGROUND_MAP[background],
    borderRadius:    RADIUS_MAP[radius],

    // 테두리: Border.tsx의 lineStyle과 동일한 grey200 색상 사용
    border: withBorder
      ? `0.0625em solid ${adaptive.grey200}`
      : undefined,

    // 클릭 가능할 경우 커서 변경
    cursor: onClick ? 'pointer' : undefined,

    // 사용자 인라인 스타일로 덮어쓰기 (최고 우선순위)
    ...htmlStyle,
  };

  return (
    <div
      style={containerStyle}
      className={className}
      onClick={onClick}
      role={role}
      aria-label={ariaLabel}
    >
      {children}
    </div>
  );
};

Box.displayName = 'Box';
export default Box;
