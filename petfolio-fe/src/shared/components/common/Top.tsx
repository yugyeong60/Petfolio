import React, { ReactNode } from 'react';
import { adaptive } from '@/shared/styles/colors';
import type {
  TypographyType, FontWeightType, TopButtonSizeType,
  TopProps, TopUpperAssetContentProps,
  TopTitleParagraphProps, TopTitleSelectorProps, TopTitleTextButtonProps,
  TopSubtitleParagraphProps, TopSubtitleSelectorProps, TopSubtitleTextButtonProps,
  TopSubtitleBadgesProps, TopRightAssetContentProps, TopRightButtonProps,
  TopLowerButtonProps, TopLowerCTAProps, TopLowerCTAButtonProps,
} from './types';

type ButtonSizeType = TopButtonSizeType;

const pxToEm = (px: number) => `${px / 16}em`;


// ==========================================
// 3. 서브 컴포넌트 실제 구현부
// ==========================================
// 위에서 정의한 Props 인터페이스를 바탕으로 실제 렌더링될 React 요소들을 만듭니다.
// 명세서에 있던 접근성 속성(role, aria-level, aria-haspopup)이 여기서 적용됩니다.

const UpperAssetContent: React.FC<TopUpperAssetContentProps> = ({ content }) => (
  <div className="top-upper-asset">{content}</div>
);

// 타이틀: 명세에 따라 role="heading"과 aria-level={1}을 부여하여 스크린 리더기가 메인 제목으로 인식하게 합니다.
const TitleParagraph: React.FC<TopTitleParagraphProps> = ({ 
  size = 22, color = adaptive.grey800, typography = 't3', fontWeight = 'bold', children, ...props 
}) => (
  <h1 
    role="heading" 
    aria-level={1} 
    style={{ fontSize: pxToEm(size), color, fontWeight }} // 숫자로 받은 size를 em으로 변환하여 적용
    {...props}
  >
    {children}
  </h1>
);

// 셀렉터: 팝업 메뉴가 열린다는 것을 알리기 위해 aria-haspopup="listbox"를 추가합니다.
const TitleSelector: React.FC<TopTitleSelectorProps> = ({ 
  color = adaptive.grey800, typography = 't3', fontWeight = 'bold', children, ...props 
}) => (
  <button 
    aria-haspopup="listbox" 
    style={{ color, fontWeight, fontSize: pxToEm(22) }} 
    {...props}
  >
    {children}
  </button>
);

const TitleTextButton: React.FC<TopTitleTextButtonProps> = ({ 
  size = 'xlarge', color = adaptive.grey800, variant, children, ...props 
}) => (
  <button style={{ color }} {...props}>{children}</button>
);

// 서브타이틀: 메인 제목 다음 계층임을 알리기 위해 role="heading"과 aria-level={2}를 부여합니다.
const SubtitleParagraph: React.FC<TopSubtitleParagraphProps> = ({ 
  size = 17, color = adaptive.grey700, typography = 't5', fontWeight = 'medium', children, ...props 
}) => (
  <h2 
    role="heading" 
    aria-level={2} 
    style={{ fontSize: pxToEm(size), color, fontWeight }} 
    {...props}
  >
    {children}
  </h2>
);

const SubtitleSelector: React.FC<TopSubtitleSelectorProps> = ({ 
  size = 17, color = adaptive.grey700, typography = 't5', fontWeight = 'medium', children, ...props 
}) => (
  <button 
    aria-haspopup="listbox" 
    style={{ fontSize: pxToEm(size), color, fontWeight }} 
    {...props}
  >
    {children}
  </button>
);

const SubtitleTextButton: React.FC<TopSubtitleTextButtonProps> = ({
  size = 'medium', variant = 'arrow', color = adaptive.grey700, children, ...props
}) => (
  <button style={{ color }} {...props}>{children}</button>
);

const SubtitleBadges: React.FC<TopSubtitleBadgesProps> = ({ badges }) => (
  <div style={{ display: 'flex', gap: pxToEm(4) }}>
    {badges.map((badge, idx) => (
      <span key={idx} className={`badge ${badge.type} ${badge.style}`}>{badge.text}</span>
    ))}
  </div>
);

const RightAssetContent: React.FC<TopRightAssetContentProps> = ({ content }) => (
  <div>{content}</div>
);

const RightButton: React.FC<TopRightButtonProps> = ({ size = 'medium', children, ...props }) => (
  <button {...props}>{children}</button>
);

const LowerButton: React.FC<TopLowerButtonProps> = ({ size = 'small', children, ...props }) => (
  <button style={{ marginTop: pxToEm(16) }} {...props}>{children}</button>
);

// 하단 2개 버튼 배치를 위해 flexbox를 사용하여 양쪽 영역을 1:1로 나눕니다.
const LowerCTA: React.FC<TopLowerCTAProps> = ({ type, leftButton, rightButton }) => (
  <div style={{ display: 'flex', gap: pxToEm(8), width: '100%' }}>
    <div style={{ flex: 1 }}>{leftButton}</div>
    <div style={{ flex: 1 }}>{rightButton}</div>
  </div>
);

const LowerCTAButton: React.FC<TopLowerCTAButtonProps> = ({ size = 'large', children, ...props }) => (
  <button style={{ width: '100%' }} {...props}>{children}</button>
);


// ==========================================
// 4. 메인 Top 컴포넌트 조립 및 모듈 내보내기
// ==========================================
// 사용자가 최종적으로 가져다 쓸 메인 껍데기 컴포넌트입니다.
// 전달받은 각 영역의 데이터(title, upper, lower 등)를 알맞은 위치에 배치합니다.

export const Top: React.FC<TopProps> & {
  UpperAssetContent: typeof UpperAssetContent;
  TitleParagraph: typeof TitleParagraph;
  TitleSelector: typeof TitleSelector;
  TitleTextButton: typeof TitleTextButton;
  SubtitleParagraph: typeof SubtitleParagraph;
  SubtitleSelector: typeof SubtitleSelector;
  SubtitleTextButton: typeof SubtitleTextButton;
  SubtitleBadges: typeof SubtitleBadges;
  RightAssetContent: typeof RightAssetContent;
  RightButton: typeof RightButton;
  LowerButton: typeof LowerButton;
  LowerCTA: typeof LowerCTA;
  LowerCTAButton: typeof LowerCTAButton;
} = ({
  title,
  upperGap = 24,
  lowerGap = 24,
  upper,
  lower,
  subtitleTop,
  subtitleBottom,
  right,
  rightVerticalAlign = 'center',
}) => {
  return (
    <div 
      style={{ 
        // 1번 영역에서 만든 pxToEm 함수를 이용해 전체 컴포넌트의 상/하단 여백을 제어합니다.
        paddingTop: pxToEm(upperGap), 
        paddingBottom: pxToEm(lowerGap),
        display: 'flex',
        flexDirection: 'column',
        position: 'relative'
      }}
    >
      {/* 타이틀 영역과 우측 요소를 좌우로 분리하는 레이아웃 */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: rightVerticalAlign === 'center' ? 'center' : 'flex-end' }}>
        
        {/* 상단 에셋, 타이틀, 서브타이틀이 세로로 쌓이는 영역 */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {upper && <div style={{ marginBottom: pxToEm(8) }}>{upper}</div>}
          {subtitleTop && <div style={{ marginBottom: pxToEm(4) }}>{subtitleTop}</div>}
          
          <div className="top-title-area">{title}</div>
          
          {subtitleBottom && <div style={{ marginTop: pxToEm(4) }}>{subtitleBottom}</div>}
        </div>

        {/* 우측 에셋이나 버튼이 들어가는 영역 */}
        {right && (
          <div style={{ marginLeft: pxToEm(16) }}>
            {right}
          </div>
        )}
      </div>

      {/* 전체 하단에 붙는 버튼 등의 영역 */}
      {lower && (
        <div style={{ marginTop: pxToEm(16) }}>
          {lower}
        </div>
      )}
    </div>
  );
};

// 합성 컴포넌트(Compound Component) 패턴의 핵심!
// 메인 객체인 Top에 서브 컴포넌트들을 연결해 줍니다.
// 이렇게 하면 사용자가 컴포넌트를 쓸 때 import를 여러 번 할 필요 없이
// <Top title={<Top.TitleParagraph>제목</Top.TitleParagraph>} /> 처럼 점 표기법으로 깔끔하게 사용할 수 있습니다.
Top.UpperAssetContent = UpperAssetContent;
Top.TitleParagraph = TitleParagraph;
Top.TitleSelector = TitleSelector;
Top.TitleTextButton = TitleTextButton;
Top.SubtitleParagraph = SubtitleParagraph;
Top.SubtitleSelector = SubtitleSelector;
Top.SubtitleTextButton = SubtitleTextButton;
Top.SubtitleBadges = SubtitleBadges;
Top.RightAssetContent = RightAssetContent;
Top.RightButton = RightButton;
Top.LowerButton = LowerButton;
Top.LowerCTA = LowerCTA;
Top.LowerCTAButton = LowerCTAButton;

export default Top;