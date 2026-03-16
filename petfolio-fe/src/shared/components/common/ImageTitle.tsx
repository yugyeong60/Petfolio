import React from 'react';
import { adaptive } from '@/shared/styles/colors';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';

// ==========================================
// 1. 타입 정의
// ==========================================

/**
 * 이미지 크기 단계
 * em 단위로 변환되어 반응형을 보장합니다.
 */
type ImageSize = 'small' | 'medium' | 'large' | 'xlarge';

/**
 * 이미지 모양
 *   square  — 정사각형 (모서리 없음)
 *   rounded — 살짝 둥근 모서리
 *   circle  — 완전한 원형 (프로필 이미지 등)
 */
type ImageShape = 'square' | 'rounded' | 'circle';

/**
 * 텍스트 정렬
 * Box/Paragraph의 alignItems와 textAlign 모두에 연동됩니다.
 */
type TextAlign = 'left' | 'center' | 'right';

// ==========================================
// 2. 상수: 스타일 매핑 테이블
// ==========================================

/**
 * ImageSize → 이미지 너비/높이 em 값 매핑
 * ListRow의 SPACING_MAP과 동일한 패턴을 따릅니다.
 */
const IMAGE_SIZE_MAP: Record<ImageSize, string> = {
  small:  '3em',    // 48px
  medium: '4.5em',  // 72px
  large:  '6em',    // 96px
  xlarge: '8em',    // 128px
};

/**
 * ImageShape → border-radius 값 매핑
 * Box의 RADIUS_MAP과 동일한 패턴을 따릅니다.
 */
const IMAGE_SHAPE_MAP: Record<ImageShape, string> = {
  square:  '0',
  rounded: '0.625em', // 10px
  circle:  '9999px',
};

/**
 * TextAlign → CSS flexbox align-items 값 매핑
 * Paragraph의 textAlign과 연동합니다.
 */
const FLEX_ALIGN_MAP: Record<TextAlign, React.CSSProperties['alignItems']> = {
  left:   'flex-start',
  center: 'center',
  right:  'flex-end',
};

// ==========================================
// 3. 인터페이스 정의
// ==========================================

/**
 * ImageTitle 컴포넌트 Props
 *
 * 이미지 + 제목 + 선택적 설명 텍스트를 수직으로 쌓아 표현하는
 * 재사용 가능한 콘텐츠 블록입니다.
 * Card 내부나 독립 콘텐츠 영역 등 다양한 맥락에서 사용할 수 있습니다.
 */
export interface ImageTitleProps {
  // --- 이미지 ---

  /** 이미지 URL (src) */
  src: string;

  /** 이미지 대체 텍스트 (접근성, @default '') */
  alt?: string;

  /** 이미지 크기 단계 (@default 'medium') */
  imageSize?: ImageSize;

  /** 이미지 모양 (@default 'rounded') */
  imageShape?: ImageShape;

  // --- 텍스트 ---

  /** 메인 제목 (필수) */
  title: React.ReactNode;

  /** 보조 설명 (선택) */
  description?: React.ReactNode;

  /** 텍스트 정렬 (@default 'center') */
  textAlign?: TextAlign;

  // --- 간격 ---

  /** 이미지와 텍스트 사이 간격 (@default '0.5em') */
  gap?: string;

  // --- 탈출구(Escape Hatch) ---

  /** 추가 인라인 스타일 */
  htmlStyle?: React.CSSProperties;

  /** 추가 className */
  className?: string;
}

// ==========================================
// 4. 메인 ImageTitle 컴포넌트
// ==========================================

/**
 * ImageTitle
 *
 * 이미지 + 제목 + 선택적 설명 텍스트를 수직으로 배치하는
 * 공유 UI 시스템의 재사용 가능한 콘텐츠 블록 컴포넌트입니다.
 *
 * 내부적으로 Box와 Paragraph를 사용해
 * 레이아웃과 텍스트 스타일의 일관성을 유지합니다.
 *
 * @example
 * // 기본 사용 (카드 내부)
 * <Card padding="medium" radius="medium" elevation="low">
 *   <ImageTitle
 *     src="/images/dog.png"
 *     alt="강아지 사진"
 *     title="포메라니안"
 *     description="3살 · 수컷"
 *   />
 * </Card>
 *
 * @example
 * // 왼쪽 정렬 + 큰 이미지
 * <ImageTitle
 *   src="/images/cat.png"
 *   alt="고양이 사진"
 *   title="나비"
 *   description="2살 · 암컷"
 *   imageSize="large"
 *   imageShape="circle"
 *   textAlign="left"
 * />
 */
export const ImageTitle: React.FC<ImageTitleProps> = ({
  src,
  alt = '',
  imageSize  = 'medium',
  imageShape = 'rounded',
  title,
  description,
  textAlign  = 'center',
  gap        = '0.5em',
  htmlStyle,
  className  = '',
}) => {

  // ---- 이미지 크기 / 모양 계산 ----
  const dimension    = IMAGE_SIZE_MAP[imageSize];
  const borderRadius = IMAGE_SHAPE_MAP[imageShape];

  // ---- 이미지 스타일 ----
  const imageStyle: React.CSSProperties = {
    width:      dimension,
    height:     dimension,
    borderRadius,
    objectFit:  'cover',    // 이미지가 영역을 꽉 채우도록
    display:    'block',
    flexShrink: 0,
  };

  // ---- 컨테이너 정렬 계산 ----
  // Box가 flex-direction="column"을 쓰므로
  // 이미지와 텍스트의 가로 정렬은 alignItems 로 제어합니다.
  const alignItems = FLEX_ALIGN_MAP[textAlign];

  return (
    <Box
      direction="column"
      alignItems={alignItems as any}
      htmlStyle={{ gap, ...htmlStyle }}
      className={className}
    >
      {/* 이미지 영역 */}
      <img
        src={src}
        alt={alt}
        style={imageStyle}
      />

      {/* 텍스트 영역: 제목 + 선택적 설명 */}
      <Box
        direction="column"
        alignItems={alignItems as any}
        htmlStyle={{ gap: '0.25em' }}  // 제목과 설명 사이 간격 (4px)
      >
        {/* 제목 */}
        {typeof title === 'string' ? (
          <Paragraph
            typography="t5"
            fontWeight="semibold"
            textAlign={textAlign}
            color={adaptive.grey800}
          >
            <Paragraph.Text>{title}</Paragraph.Text>
          </Paragraph>
        ) : (
          title
        )}

        {/* 설명 (선택) */}
        {description && (
          typeof description === 'string' ? (
            <Paragraph
              typography="t6"
              fontWeight="regular"
              textAlign={textAlign}
              color={adaptive.grey500}
            >
              <Paragraph.Text>{description}</Paragraph.Text>
            </Paragraph>
          ) : (
            description
          )
        )}
      </Box>
    </Box>
  );
};

ImageTitle.displayName = 'ImageTitle';
export default ImageTitle;
