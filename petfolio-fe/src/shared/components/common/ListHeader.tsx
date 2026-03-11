import React, { ReactNode } from 'react';
import { adaptive, ui } from '@/shared/styles/colors';

// ==========================================
// 1. 공통 타입 정의
// ==========================================

type TypographyType = 't4' | 't5' | 't6' | 't7';
type FontWeightType = 'bold' | 'medium' | 'regular';
type ButtonSizeType = 'xsmall' | 'medium' | 'large';
type TextButtonVariant = 'arrow' | 'underline' | 'clear';

const getFontWeight = (weight?: FontWeightType) => {
  switch (weight) {
    case 'bold': return 700;
    case 'medium': return 500;
    case 'regular':
    default: return 400;
  }
};

// ==========================================
// 2. 메인 ListHeader Props
// ==========================================

export interface ListHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  descriptionPosition?: 'top' | 'bottom';
  right?: ReactNode;
  rightAlignment?: 'center' | 'bottom';
}

// ==========================================
// 3. 서브 컴포넌트 Props 정의
// ==========================================

export interface ListHeaderTitleParagraphProps {
  typography?: TypographyType;
  fontWeight?: FontWeightType;
  color?: string;
  children: ReactNode;
}

export interface ListHeaderTitleTextButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  size?: ButtonSizeType;
  fontWeight?: FontWeightType;
  color?: string;
  variant?: TextButtonVariant;
  children: ReactNode;
}

export interface ListHeaderTitleSelectorProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  typography?: TypographyType;
  color?: string;
  fontWeight?: FontWeightType;
  children: ReactNode;
}

export interface ListHeaderDescriptionParagraphProps {
  children: ReactNode;
}

export interface ListHeaderRightTextProps {
  typography?: TypographyType;
  color?: string;
  children: ReactNode;
}

export interface ListHeaderRightArrowProps {
  typography?: TypographyType;
  color?: string;
  arrowColor?: string;
  onClick?: () => void;
  children: ReactNode;
}

// ==========================================
// 4. 서브 컴포넌트 구현
// ==========================================

// --- 제목: 텍스트(문단) ---
const TitleParagraph: React.FC<ListHeaderTitleParagraphProps> = ({
  typography = 't5',
  fontWeight = 'bold',
  color = adaptive.grey800,
  children,
}) => (
  <span
    className={`paragraph ${typography}`}
    style={{
      fontWeight: getFontWeight(fontWeight),
      color,
    }}
  >
    {children}
  </span>
);

// --- 제목: 텍스트 버튼 ---
const TitleTextButton: React.FC<ListHeaderTitleTextButtonProps> = ({
  size = 'medium',
  fontWeight = 'bold',
  color = adaptive.grey600,
  variant = 'arrow',
  children,
  ...props
}) => {
  const variantStyle: React.CSSProperties = {
    textDecoration: variant === 'underline' ? 'underline' : 'none',
  };

  return (
    <button
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '0.25em',
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: 0,
        fontWeight: getFontWeight(fontWeight),
        color,
        ...variantStyle,
      }}
      {...props}
    >
      {children}
      {variant === 'arrow' && (
        <svg
          width="1em"
          height="1em"
          viewBox="0 0 24 24"
          fill="none"
          style={{ opacity: 0.5 }}
        >
          <path
            d="M9 18L15 12L9 6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </button>
  );
};

// --- 제목: 셀렉터 (드롭다운 스타일) ---
const TitleSelector: React.FC<ListHeaderTitleSelectorProps> = ({
  typography = 't5',
  color = adaptive.grey800,
  fontWeight = 'bold',
  children,
  ...props
}) => (
  <button
    aria-haspopup="listbox"
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.25em',
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      padding: 0,
      fontWeight: getFontWeight(fontWeight),
      color,
    }}
    {...props}
  >
    {children}
    {/* 셀렉터 화살표 (▼) */}
    <svg
      width="0.75em"
      height="0.75em"
      viewBox="0 0 24 24"
      fill="none"
      style={{ opacity: 0.4 }}
    >
      <path
        d="M6 9L12 15L18 9"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </button>
);

// --- 보조 설명 ---
const DescriptionParagraph: React.FC<ListHeaderDescriptionParagraphProps> = ({
  children,
}) => (
  <span
    style={{
      color: ui.descriptionText,
      fontSize: '0.8125em',
    }}
  >
    {children}
  </span>
);

// --- 오른쪽: 텍스트 ---
const RightText: React.FC<ListHeaderRightTextProps> = ({
  typography = 't7',
  color = adaptive.grey500,
  children,
}) => (
  <span
    className={`paragraph ${typography}`}
    style={{ color }}
  >
    {children}
  </span>
);

// --- 오른쪽: 화살표 + 텍스트 ---
const RightArrow: React.FC<ListHeaderRightArrowProps> = ({
  typography = 't7',
  color = adaptive.grey500,
  arrowColor = adaptive.grey400,
  onClick,
  children,
}) => (
  <button
    onClick={onClick}
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '0.125em',
      background: 'none',
      border: 'none',
      cursor: onClick ? 'pointer' : 'default',
      padding: 0,
      color,
    }}
  >
    <span className={`paragraph ${typography}`}>{children}</span>
    <svg
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
    >
      <path
        d="M9 18L15 12L9 6"
        stroke={arrowColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </button>
);

// ==========================================
// 5. 메인 ListHeader 컴포넌트
// ==========================================

const ListHeaderMain = ({
  title,
  description,
  descriptionPosition = 'top',
  right,
  rightAlignment = 'center',
}: ListHeaderProps) => {
  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: rightAlignment === 'center' ? 'center' : 'flex-end',
        padding: '1em 1.5em',
      }}
    >
      {/* 좌측: 보조설명 + 제목 */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25em' }}>
        {descriptionPosition === 'top' && description}
        {title}
        {descriptionPosition === 'bottom' && description}
      </div>

      {/* 우측: 악세사리 */}
      {right && (
        <div style={{ flexShrink: 0, marginLeft: '1em' }}>
          {right}
        </div>
      )}
    </div>
  );
};

// ==========================================
// 6. Compound Component 패턴 조립
// ==========================================

export const ListHeader = Object.assign(ListHeaderMain, {
  TitleParagraph,
  TitleTextButton,
  TitleSelector,
  DescriptionParagraph,
  RightText,
  RightArrow,
});

export default ListHeader;