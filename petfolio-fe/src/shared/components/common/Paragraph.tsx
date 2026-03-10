import React, { createContext, useContext, CSSProperties, ElementType } from 'react';

// ==========================================
// 1. 공통 타입 정의 및 Context 설정
// ==========================================
// 이 부분은 컴포넌트 전체에서 공통으로 사용할 속성(Props)들의 '종류'를 미리 정의해두는 곳입니다.
// 오타를 방지하고, 자동완성을 지원받기 위해 TypeScript의 유니온 타입(|)을 사용했습니다.
export type TypographyType = 
  | "t1" | "st1" | "st2" | "st3" | "t2" | "st4" | "st5" | "st6" 
  | "t3" | "st7" | "t4" | "st8" | "st9" | "t5" | "st10" | "t6" 
  | "st11" | "t7" | "st12" | "st13";

export type FontWeightType = "regular" | "medium" | "semibold" | "bold";

export type TextAlignType = 
  | "inherit" | "initial" | "revert" | "revert-layer" | "unset" 
  | "center" | "end" | "justify" | "left" | "match-parent" | "right" | "start";

// [핵심 로직] Context API 설정
// 부모 컴포넌트인 <Paragraph>에 설정된 폰트 크기, 색상, 굵기를 
// 자식 컴포넌트(<Paragraph.Text>, <Paragraph.Badge> 등)가 알아서 가져다 쓸 수 있도록 '공유 공간'을 만듭니다.
interface ParagraphContextProps {
  typography: TypographyType;
  color?: string;
  fontWeight?: FontWeightType;
}
const ParagraphContext = createContext<ParagraphContextProps | null>(null);


// ==========================================
// 2. 폰트 굵기 매핑 헬퍼 함수
// ==========================================
// 우리가 흔히 부르는 'bold', 'regular' 같은 문자열을
// 실제 CSS에서 사용하는 숫자(700, 400)로 변환해주는 편의성 함수입니다.
const getFontWeight = (weight?: FontWeightType) => {
  switch (weight) {
    case 'medium': return 500;
    case 'semibold': return 600;
    case 'bold': return 700;
    case 'regular':
    default: return 400;
  }
};


// ==========================================
// 3. 하위 컴포넌트 인터페이스 & 구현
// ==========================================
// 여기서부터는 <Paragraph> 안에 들어갈 조각(블록)들을 하나씩 만듭니다.

// --- [조각 1] Paragraph.Text ---
// 역할: 실제 글씨를 화면에 렌더링하는 기본 컴포넌트입니다.
export interface ParagraphTextProps {
  id?: string;
  style?: CSSProperties;
  className?: string;
  children: React.ReactNode;
  typography?: TypographyType;
  fontWeight?: FontWeightType;
  color?: string;
}

const Text: React.FC<ParagraphTextProps> = ({ id, style, className, children, typography, fontWeight, color }) => {
  // useContext를 사용해 부모(<Paragraph>)의 설정값을 몰래 훔쳐옵니다(?).
  const context = useContext(ParagraphContext);
  // 내가 직접 속성을 받았다면 그걸 쓰고, 아니면 부모의 것을 쓰고, 둘 다 없으면 기본값('t5')을 씁니다.
  const currentTypography = typography || context?.typography || 't5';
  
  const textStyle: CSSProperties = {
    fontWeight: getFontWeight(fontWeight || context?.fontWeight),
    color: color || context?.color || 'inherit',
    ...style, // 외부에서 추가로 주입한 style이 있다면 덮어씌웁니다.
  };

  return (
    <span id={id} className={`paragraph-text ${currentTypography} ${className || ''}`} style={textStyle}>
      {children}
    </span>
  );
};


// --- [조각 2] Paragraph.Icon ---
// 역할: 텍스트 중간에 아이콘을 넣을 때 사용합니다.
export interface ParagraphIconProps {
  id?: string;
  style?: CSSProperties;
  className?: string;
  name: string; // 예: "heart-line"
  typography?: TypographyType;
}

const Icon: React.FC<ParagraphIconProps> = ({ id, style, className, name, typography }) => {
  const context = useContext(ParagraphContext);
  
  // [핵심 로직] em 단위 스케일링
  // width와 height를 '1.2em'으로 설정해서, 현재 부모의 폰트 크기(1em)보다 
  // 살짝(1.2배) 크게 만들어 텍스트와 높낮이 밸런스를 맞춥니다.
  const iconStyle: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: '1.2em', 
    height: '1.2em', 
    verticalAlign: 'text-bottom', // 텍스트의 밑선에 아이콘을 맞춥니다.
    ...style,
  };

  return (
    <span id={id} className={`paragraph-icon ${className || ''}`} style={iconStyle}>
      {/* 이 부분은 실제 프로젝트의 SVG나 아이콘 폰트 방식에 맞춰 수정해서 쓰면 됩니다. */}
      <i className={`icon-${name}`} style={{ width: '100%', height: '100%', display: 'block' }} />
    </span>
  );
};


// --- [조각 3] Paragraph.Badge ---
// 역할: 텍스트 옆에 조그마한 태그나 뱃지(예: [New], [만세])를 달아줍니다.
export interface ParagraphBadgeProps {
  id?: string;
  className?: string;
  htmlStyle?: CSSProperties;
  children: React.ReactNode;
  typography?: TypographyType;
  // 기존 스크린샷 코드와 제공해주신 표의 속성명이 달라서, 둘 다 호환되도록 여러 개를 열어두었습니다.
  style?: "fill" | "weak";
  variant?: "fill" | "weak";
  type?: "blue" | "teal" | "green" | "red" | "yellow" | "elephant";
  color?: "blue" | "teal" | "green" | "red" | "yellow" | "elephant";
}

const Badge: React.FC<ParagraphBadgeProps> = ({ id, className, htmlStyle, children, typography, style, variant, type, color }) => {
  const context = useContext(ParagraphContext);
  const currentTypography = typography || context?.typography || 't5';
  const badgeVariant = variant || style || 'fill';
  const badgeColor = color || type || 'blue';

  const baseStyle: CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    // [핵심 로직] 여기도 모두 em 단위! 부모 폰트가 커지면 뱃지 뚱뚱이도 같이 커집니다.
    padding: '0.15em 0.4em', 
    borderRadius: '0.3em',   
    fontSize: '0.85em',      // 글씨보다는 살짝 작게 표시
    fontWeight: getFontWeight('semibold'),
    marginLeft: '0.2em',     // 앞의 글씨와 띄어쓰기 간격
    verticalAlign: 'middle',
    ...htmlStyle,
  };

  // variant(fill, weak)에 따라 배경색과 글자색을 뒤집어줍니다. 
  // 실제 사용하실 때는 프로젝트의 CSS 변수(--color-blue 등)와 매핑되도록 디자인 시스템에 맞게 수정하세요.
  if (badgeVariant === 'fill') {
    baseStyle.backgroundColor = `var(--color-${badgeColor}, ${badgeColor})`;
    baseStyle.color = '#fff';
  } else {
    baseStyle.backgroundColor = `var(--color-${badgeColor}-weak, #f0f0f0)`;
    baseStyle.color = `var(--color-${badgeColor}, ${badgeColor})`;
  }

  return (
    <span id={id} className={`paragraph-badge ${currentTypography} ${className || ''}`} style={baseStyle}>
      {children}
    </span>
  );
};


// --- [조각 4] Paragraph.Link ---
// 역할: 클릭할 수 있는 하이퍼링크 텍스트를 만듭니다.
export interface ParagraphLinkProps {
  as?: ElementType; // 'a' 태그 대신 'Link'(react-router-dom) 등을 쓸 수 있게 해줍니다.
  href?: string;
  type?: "underline" | "clear" | "none"; 
  typography?: TypographyType;
  fontWeight?: FontWeightType;
  color?: string;
  children: React.ReactNode;
  className?: string;
  style?: CSSProperties;
}

const Link: React.FC<ParagraphLinkProps> = ({ as: Component = 'a', href, type = 'clear', typography, fontWeight, color, children, className, style }) => {
  const context = useContext(ParagraphContext);
  
  const linkStyle: CSSProperties = {
    // type이 'underline'일 때만 밑줄을 긋습니다.
    textDecoration: type === 'underline' ? 'underline' : 'none',
    color: color || context?.color || 'var(--tds-paragraph-color, #3182f6)', 
    fontWeight: getFontWeight(fontWeight || context?.fontWeight),
    cursor: 'pointer',
    ...style,
  };

  return (
    // Component 변수를 쓰면 <a href="..."> 대신 <Link to="..."> 처럼 유연하게 변신시킬 수 있습니다.
    <Component href={href} className={`paragraph-link ${className || ''}`} style={linkStyle}>
      {children}
    </Component>
  );
};


// ==========================================
// 4. 메인 컴포넌트 Paragraph (대장 컴포넌트)
// ==========================================
// 역할: 이 모든 조각들을 감싸는 큰 틀(<p> 태그)을 렌더링하고, 하위 컴포넌트들에게 Context를 뿌려줍니다.
export interface ParagraphProps {
  typography: TypographyType; // 전체 텍스트 크기를 결정하는 필수값
  display?: "block" | "inline";
  ellipsisAfterLines?: number; // 몇 줄 뒤에 말줄임표(...)를 그릴지 결정
  textAlign?: TextAlignType;
  fontWeight?: FontWeightType;
  color?: string;
  children: React.ReactNode;
  className?: string;
  style?: CSSProperties;
}

export const Paragraph = ({
  typography,
  display = 'block',
  ellipsisAfterLines,
  textAlign,
  fontWeight = 'regular',
  color,
  children,
  className,
  style,
}: ParagraphProps) => {
  
  const containerStyle: CSSProperties = {
    display: display,
    textAlign: textAlign,
    fontWeight: getFontWeight(fontWeight),
    color: color,
    margin: 0, // p 태그의 기본 마진을 초기화합니다.
    ...style,
  };

  // [핵심 로직] 말줄임표(Line Clamp) 처리
  // ellipsisAfterLines에 숫자(예: 2)가 들어오면 2줄까지만 보여주고 나머지는 '...'으로 자르는 CSS 매직입니다.
  if (ellipsisAfterLines) {
    containerStyle.display = '-webkit-box';
    containerStyle.WebkitLineClamp = ellipsisAfterLines;
    containerStyle.WebkitBoxOrient = 'vertical';
    containerStyle.overflow = 'hidden';
    containerStyle.textOverflow = 'ellipsis';
  }

  // 예시: "paragraph t5" 같은 클래스명이 만들어집니다.
  const paragraphClassName = `paragraph ${typography} ${className || ''}`;

  return (
    // Provider로 감싸서, 내부에 있는 조각들에게 내(Paragraph)가 받은 typography, color, fontWeight를 방송(Broadcasting)합니다.
    <ParagraphContext.Provider value={{ typography, color, fontWeight }}>
      <p className={paragraphClassName.trim()} style={containerStyle}>
        {children}
      </p>
    </ParagraphContext.Provider>
  );
};


// ==========================================
// 5. 컴포넌트 조립 (Compound Component Pattern)
// ==========================================
// 대장인 Paragraph 컴포넌트에 하위 조각들을 덕지덕지 붙여줍니다.
// 이렇게 하면 사용자가 import Paragraph 하나만 해서 <Paragraph.Text>, <Paragraph.Badge> 형태로 깔끔하게 쓸 수 있습니다.
Paragraph.Text = Text;
Paragraph.Icon = Icon;
Paragraph.Badge = Badge;
Paragraph.Link = Link;

export default Paragraph;