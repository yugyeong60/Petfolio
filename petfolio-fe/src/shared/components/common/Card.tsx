import React from 'react';
import { adaptive, colors } from '@/shared/styles/colors';
import { Box } from '@/shared/components/common/Box';
import type { BoxProps, CardElevation, CardProps, CardHeaderProps, CardMediaProps, CardFooterProps } from './types';

const ELEVATION_MAP: Record<CardElevation, string | undefined> = {
  none:   undefined,
  low:    '0 0.0625em 0.25em rgba(0, 0, 0, 0.06)',
  medium: '0 0.125em 0.5em rgba(0, 0, 0, 0.10)',
  high:   '0 0.25em 1em rgba(0, 0, 0, 0.15)',
};
// 4. 서브컴포넌트 구현
// ==========================================

/**
 * Card.Header
 * 카드 상단 타이틀 + 우측 액세서리 레이아웃
 * ListHeader의 스타일 방식을 참고했습니다.
 */
const Header: React.FC<CardHeaderProps> = ({
  title,
  right,
  htmlStyle,
  className = '',
}) => {
  const headerStyle: React.CSSProperties = {
    display:        'flex',
    justifyContent: 'space-between',
    alignItems:     'center',
    padding:        '0.75em 1em',           // 12px 16px
    borderBottom:   `0.0625em solid ${adaptive.grey200}`,
    ...htmlStyle,
  };

  return (
    <div style={headerStyle} className={className}>
      <div style={{ flex: 1 }}>{title}</div>
      {right && (
        <div style={{ flexShrink: 0, marginLeft: '0.75em' }}>{right}</div>
      )}
    </div>
  );
};

/**
 * Card.Media
 * 이미지나 미디어 요소를 카드 내부에서 일정 높이로 표시합니다.
 * src가 제공되면 <img>를 렌더링하고,
 * children이 제공되면 children을 렌더링합니다.
 */
const Media: React.FC<CardMediaProps> = ({
  src,
  alt = '',
  height = '12em',
  children,
  htmlStyle,
  className = '',
}) => {
  const mediaStyle: React.CSSProperties = {
    width:      '100%',
    height,
    overflow:   'hidden',
    flexShrink: 0,
    ...htmlStyle,
  };

  const imgStyle: React.CSSProperties = {
    width:    '100%',
    height:   '100%',
    objectFit:'cover',
    display:  'block',
  };

  return (
    <div style={mediaStyle} className={className}>
      {children ?? (src && <img src={src} alt={alt} style={imgStyle} />)}
    </div>
  );
};

/**
 * Card.Footer
 * 카드 하단 구분선 + 버튼/텍스트 영역
 * Top.LowerCTA와 동일하게 flex 레이아웃을 사용합니다.
 */
const Footer: React.FC<CardFooterProps> = ({
  children,
  htmlStyle,
  className = '',
}) => {
  const footerStyle: React.CSSProperties = {
    display:     'flex',
    alignItems:  'center',
    padding:     '0.75em 1em',             // 12px 16px
    borderTop:   `0.0625em solid ${adaptive.grey200}`,
    ...htmlStyle,
  };

  return (
    <div style={footerStyle} className={className}>
      {children}
    </div>
  );
};

// ==========================================
// 5. 메인 Card 컴포넌트
// ==========================================

/**
 * Card
 *
 * 공유 UI 시스템의 재사용 가능한 카드 컨테이너 컴포넌트입니다.
 * 내부적으로 Box를 사용해 레이아웃 일관성을 유지하며,
 * Compound Component 패턴으로 Card.Header / Card.Media / Card.Footer를 제공합니다.
 *
 * @example
 * // 기본 콘텐츠 카드
 * <Card padding="medium" radius="medium" elevation="low">
 *   <p>내용</p>
 * </Card>
 *
 * @example
 * // 헤더 + 미디어 + 푸터 조합
 * <Card elevation="medium" radius="large">
 *   <Card.Header title={<strong>카드 제목</strong>} right={<Button>더보기</Button>} />
 *   <Card.Media src="/images/pet.png" alt="반려동물" />
 *   <Card.Footer>
 *     <Button display="block" size="medium">자세히 보기</Button>
 *   </Card.Footer>
 * </Card>
 */
const CardMain: React.FC<CardProps> = ({
  children,
  elevation = 'low',
  clickable = false,
  withBorder,
  background = 'white',
  radius = 'medium',
  htmlStyle,
  className = '',
  onClick,
  ...boxProps
}) => {
  // elevation이 'none'이면 그림자 대신 테두리로 카드 경계를 표시합니다.
  const shouldShowBorder = withBorder ?? elevation === 'none';

  // hover 시 opacity 변화를 위한 인라인 스타일 적용
  // (CSS :hover 가상 클래스는 인라인 스타일로 적용 불가하므로
  //  className 방식이 더 적합하지만, 기존 컴포넌트의 transition 패턴을 따릅니다.)
  const cardStyle: React.CSSProperties = {
    boxShadow:  ELEVATION_MAP[elevation],
    transition: 'opacity 0.2s ease, box-shadow 0.2s ease',
    overflow:   'hidden',     // Media 이미지가 radius 영역 밖으로 넘치지 않도록
    ...htmlStyle,
  };

  return (
    <Box
      direction="column"
      background={background}
      radius={radius}
      withBorder={shouldShowBorder}
      onClick={onClick}
      htmlStyle={cardStyle}
      className={`${clickable ? 'card-clickable' : ''} ${className}`.trim()}
      {...boxProps}
    >
      {/* card-clickable 클래스 hover 효과 정의 */}
      {clickable && (
        <style>{`
          .card-clickable {
            cursor: pointer;
          }
          .card-clickable:active {
            opacity: 0.75;
          }
        `}</style>
      )}
      {children}
    </Box>
  );
};

// ==========================================
// 6. Compound Component 패턴 조립 및 export
// ==========================================

/**
 * Header, Media, Footer를 Card.XXX 형태로 연결합니다.
 *
 * 사용 예:
 *   <Card.Header />
 *   <Card.Media />
 *   <Card.Footer />
 */
export const Card = Object.assign(CardMain, {
  Header,
  Media,
  Footer,
});

Card.displayName = 'Card';
export default Card;
