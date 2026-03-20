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

  const dimension    = IMAGE_SIZE_MAP[imageSize];
  const borderRadius = IMAGE_SHAPE_MAP[imageShape];

  const imageStyle: React.CSSProperties = {
    width:      dimension,
    height:     dimension,
    borderRadius,
    objectFit:  'cover',
    display:    'block',
    flexShrink: 0,
  };

  const alignItems = FLEX_ALIGN_MAP[textAlign];

  return (
    <Box
      direction="column"
      alignItems={alignItems as any}
      htmlStyle={{ gap, ...htmlStyle }}
      className={className}
    >

      <img
        src={src}
        alt={alt}
        style={imageStyle}
      />

      <Box
        direction="column"
        alignItems={alignItems as any}
        htmlStyle={{ gap: '0.25em' }}
      >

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
