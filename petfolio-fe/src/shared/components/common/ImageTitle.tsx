import React from 'react';
import { adaptive } from '@/shared/styles/colors';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import type { ImageSize, ImageShape, ImageTextAlign, ImageTitleProps } from './types';

type TextAlign = ImageTextAlign;

const IMAGE_SIZE_MAP: Record<ImageSize, string> = {
  small: '3em', medium: '4.5em', large: '6em', xlarge: '8em',
};

const IMAGE_SHAPE_MAP: Record<ImageShape, string> = {
  square: '0', rounded: '0.625em', circle: '9999px',
};

const FLEX_ALIGN_MAP: Record<TextAlign, React.CSSProperties['alignItems']> = {
  left: 'flex-start', center: 'center', right: 'flex-end',
};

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
