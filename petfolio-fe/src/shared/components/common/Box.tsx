import { adaptive } from '@/shared/styles/colors';
import type { SpacingSize, RadiusSize, BoxBackground, FlexAlign, BoxProps } from './types';

const SPACING_MAP: Record<SpacingSize, string> = {
  none: '0',
  xsmall: '0.25em',
  small: '0.5em',
  medium: '1em',
  large: '1.5em',
  xlarge: '2em',
};

const RADIUS_MAP: Record<RadiusSize, string> = {
  none: '0',
  small: '0.375em',
  medium: '0.75em',
  large: '1em',
  circle: '9999px',
};

const BACKGROUND_MAP: Record<BoxBackground, string> = {
  white: '#FFFFFF',
  grey: adaptive.grey100,
  transparent: 'transparent',
};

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

  padding = 'none',
  paddingVertical,
  paddingHorizontal,

  margin = 'none',
  marginVertical,
  marginHorizontal,

  background = 'transparent',
  withBorder = false,
  radius = 'none',

  direction = 'column',
  alignItems,
  justifyContent,
  wrap = false,
  gap,
  fullWidth = false,

  htmlStyle,
  className = '',
  onClick,
  role,
  'aria-label': ariaLabel,
}) => {

  // ---- 패딩 계산 ----
  // paddingVertical / paddingHorizontal이 지정된 경우 개별 적용합니다.
  const paddingTop = paddingVertical ? SPACING_MAP[paddingVertical] : SPACING_MAP[padding];
  const paddingBottom = paddingVertical ? SPACING_MAP[paddingVertical] : SPACING_MAP[padding];
  const paddingLeft = paddingHorizontal ? SPACING_MAP[paddingHorizontal] : SPACING_MAP[padding];
  const paddingRight = paddingHorizontal ? SPACING_MAP[paddingHorizontal] : SPACING_MAP[padding];

  // ---- 마진 계산 ----
  const marginTop = marginVertical ? SPACING_MAP[marginVertical] : SPACING_MAP[margin];
  const marginBottom = marginVertical ? SPACING_MAP[marginVertical] : SPACING_MAP[margin];
  const marginLeft = marginHorizontal ? SPACING_MAP[marginHorizontal] : SPACING_MAP[margin];
  const marginRight = marginHorizontal ? SPACING_MAP[marginHorizontal] : SPACING_MAP[margin];

  // ---- 최종 스타일 합성 ----
  const containerStyle: React.CSSProperties = {
    // 박스 기본 레이아웃 (항상 flex 컨테이너로 동작)
    display: 'flex',
    flexDirection: direction,
    flexWrap: wrap ? 'wrap' : 'nowrap',
    alignItems: alignItems,
    justifyContent: justifyContent,
    gap: gap ? SPACING_MAP[gap] : undefined,

    // 크기
    width: fullWidth ? '100%' : undefined,
    boxSizing: 'border-box',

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
    borderRadius: RADIUS_MAP[radius],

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
