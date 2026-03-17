'use client';

import React, { forwardRef, useImperativeHandle, useState, useRef } from 'react';
import { ui } from '@/shared/styles/colors';

// ==========================================
// 1. Interfaces
// ==========================================

/**
 * ListRow 컴포넌트에 전달되는 Props 정의
 */
export interface ListRowProps {

  // 상단 border 스타일 (들여쓰기 여부)
  border?: 'indented' | 'none';

  // 비활성화 여부
  disabled?: boolean;

  // disabled일 때 배경 스타일
  disabledStyle?: 'type1' | 'type2';

  // 위아래 padding 크기
  verticalPadding?: 'small' | 'medium' | 'large' | 'xlarge';

  // 좌우 padding 크기
  horizontalPadding?: 'small' | 'medium';

  // 왼쪽 영역 (아이콘, 아바타 등)
  left?: React.ReactNode;

  // 왼쪽 영역 정렬
  leftAlignment?: 'top' | 'center';

  // 메인 콘텐츠 영역
  contents?: React.ReactNode;

  // 오른쪽 영역 (버튼, 텍스트 등)
  right?: React.ReactNode;

  // 오른쪽 영역 정렬
  rightAlignment?: 'top' | 'center';

  // 오른쪽에 화살표 표시 여부
  withArrow?: boolean;

  // 터치 효과 적용 여부
  withTouchEffect?: boolean;

  // 클릭 이벤트
  onClick?: React.MouseEventHandler<HTMLDivElement>;

  // 추가 className
  className?: string;
}

/**
 * 부모 컴포넌트에서 ref를 통해
 * ListRow의 애니메이션을 직접 실행할 수 있도록 하는 인터페이스
 */
export interface ListRowRef {

  // shine 애니메이션 실행
  shine: (duration?: number) => void;

  // blink 애니메이션 실행
  blink: (duration?: number) => void;
}

/**
 * Skeleton UI Loader Props
 */
export interface ListRowLoaderProps {

  // loader 모양
  type?: 'square' | 'circle' | 'bar';

  // padding 설정
  verticalPadding?: 'extraSmall' | 'small' | 'medium' | 'large';
}

// ==========================================
// 2. Constants & Helpers (em 단위 매핑)
// ==========================================

/**
 * vertical padding 값 매핑
 * em 단위를 사용해 반응형에 유리하게 구성
 */
const VERTICAL_PADDING_MAP = {
  extraSmall: '0.25em', // 4px
  small: '0.5em',       // 8px
  medium: '0.75em',     // 12px
  large: '1em',         // 16px
  xlarge: '1.5em',      // 24px
};

/**
 * horizontal padding 값 매핑
 */
const HORIZONTAL_PADDING_MAP = {
  small: '1.25em',      // 20px
  medium: '1.5em',      // 24px
};

// ==========================================
// 3. Main Component
// ==========================================

/**
 * ListRow 메인 컴포넌트
 * 리스트 형태 UI에서 하나의 Row를 표현
 *
 * forwardRef를 사용해 부모에서 shine / blink 애니메이션을 호출 가능
 */
const ListRowComponent = forwardRef<ListRowRef, ListRowProps>((props, ref) => {

  // props 구조 분해 및 기본값 설정
  const {
    border = 'indented',
    disabled = false,
    disabledStyle = 'type1',
    verticalPadding = 'medium',
    horizontalPadding = 'medium',
    left,
    leftAlignment = 'center',
    contents,
    right,
    rightAlignment = 'center',
    withArrow = false,
    withTouchEffect = false,
    onClick,
    className = '',
  } = props;

  /**
   * 현재 실행중인 효과 상태
   * shine / blink / null
   */
  const [effect, setEffect] = useState<'shine' | 'blink' | null>(null);

  /**
   * 애니메이션 종료를 위한 타이머
   */
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  /**
   * 애니메이션 실행 함수
   */
  const triggerEffect = (type: 'shine' | 'blink', duration: number) => {

    // effect 상태 변경
    setEffect(type);

    // 기존 타이머 제거
    if (timerRef.current) clearTimeout(timerRef.current);

    // duration 후 애니메이션 종료
    timerRef.current = setTimeout(() => setEffect(null), duration * 1000);
  };

  /**
   * 부모 컴포넌트에서 사용할 수 있는 메서드 노출
   */
  useImperativeHandle(ref, () => ({
    shine: (duration = 2) => triggerEffect('shine', duration),
    blink: (duration = 1.5) => triggerEffect('blink', duration),
  }));

  /**
   * 클릭 가능 여부 판단
   */
  const isClickable = !disabled && (onClick || withTouchEffect);

  /**
   * Row 컨테이너 스타일
   */
  const containerStyle: React.CSSProperties = {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',

    // padding 계산
    padding: `${VERTICAL_PADDING_MAP[verticalPadding]} ${HORIZONTAL_PADDING_MAP[horizontalPadding]}`,

    // disabled 상태에 따른 배경색
    backgroundColor: disabled
      ? disabledStyle === 'type2'
        ? 'rgba(0, 0, 0, 0.04)'
        : 'rgba(255, 255, 255, 0.5)'
      : 'transparent',

    opacity: disabled ? 0.5 : 1,

    cursor: isClickable ? 'pointer' : 'default',

    overflow: 'hidden',

    userSelect: 'none',

    transition: 'background-color 0.2s ease',
  };

  /**
   * 상단 border 스타일
   */
  const borderStyle: React.CSSProperties = {
    position: 'absolute',
    top: 0,
    right: 0,

    // indented일 경우 왼쪽 padding 만큼 들여쓰기
    left: border === 'indented'
      ? HORIZONTAL_PADDING_MAP[horizontalPadding]
      : 0,

    height: '1px',

    backgroundColor: 'rgba(0, 0, 0, 0.05)',

    display: border === 'none' ? 'none' : 'block',
  };

  return (
    <>
      {/* 애니메이션 CSS 정의 */}
      <style>{`
        @keyframes listRowBlink {
          0%, 100% { background-color: transparent; }
          50% { background-color: rgba(0, 100, 255, 0.1); }
        }

        @keyframes listRowShine {
          0% { left: -100%; }
          100% { left: 100%; }
        }

        /* 클릭 시 터치 효과 */
        .list-row-touchable:active {
          background-color: rgba(0, 0, 0, 0.05) !important;
        }

        /* blink 효과 */
        .list-row-blink {
          animation: listRowBlink 1.5s ease-in-out;
        }

        /* shine 효과 */
        .list-row-shine::after {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 50%;
          height: 100%;

          background: linear-gradient(
            to right,
            transparent,
            rgba(255,255,255,0.6),
            transparent
          );

          transform: skewX(-20deg);

          animation: listRowShine 1s ease-in-out;
        }
      `}</style>

      {/* Row Container */}
      <div
        className={`
          ${isClickable ? 'list-row-touchable' : ''}
          ${effect === 'blink' ? 'list-row-blink' : ''}
          ${effect === 'shine' ? 'list-row-shine' : ''}
          ${className}
        `.trim()}
        style={containerStyle}

        // disabled 상태면 클릭 차단
        onClick={disabled ? undefined : onClick}
      >

        {/* 상단 구분선 */}
        <div style={borderStyle} />

        {/* Left Area (아이콘, 프로필 등) */}
        {left && (
          <div
            style={{
              display: 'flex',
              alignItems: leftAlignment === 'top'
                ? 'flex-start'
                : 'center',
              marginRight: '1em',
              flexShrink: 0,
            }}
          >
            {left}
          </div>
        )}

        {/* Main Contents */}
        {contents && (
          <div
            style={{
              flex: 1,
              overflow: 'hidden',
            }}
          >
            {contents}
          </div>
        )}

        {/* Right Area */}
        {(right || withArrow) && (
          <div
            style={{
              display: 'flex',
              alignItems: rightAlignment === 'top'
                ? 'flex-start'
                : 'center',
              marginLeft: '1em',
              flexShrink: 0,
            }}
          >

            {right}

            {/* 화살표 */}
            {withArrow && (
              <svg
                width="1em"
                height="1em"
                viewBox="0 0 24 24"
                fill="none"
                style={{
                  marginLeft: '0.25em',
                  opacity: 0.3,
                }}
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
          </div>
        )}

      </div>
    </>
  );
});

ListRowComponent.displayName = 'ListRow';

// ==========================================
// 4. Sub-component: Loader (Skeleton UI)
// ==========================================

/**
 * 데이터 로딩 중 표시되는 Skeleton UI
 */
const Loader = ({
  type = 'square',
  verticalPadding = 'medium',
}: ListRowLoaderProps) => {

  const containerStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    padding: `${VERTICAL_PADDING_MAP[verticalPadding]} ${HORIZONTAL_PADDING_MAP.medium}`,
  };

  /**
   * loader 모양에 따른 스타일 반환
   */
  const getShapeStyle = (): React.CSSProperties => {

    const baseStyle: React.CSSProperties = {
      backgroundColor: ui.skeleton,
      animation: 'pulse 1.5s infinite ease-in-out',
    };

    if (type === 'circle')
      return {
        ...baseStyle,
        width: '2.5em',
        height: '2.5em',
        borderRadius: '50%',
        marginRight: '1em',
      };

    if (type === 'square')
      return {
        ...baseStyle,
        width: '2.5em',
        height: '2.5em',
        borderRadius: '0.5em',
        marginRight: '1em',
      };

    return {
      ...baseStyle,
      width: '100%',
      height: '1.25em',
      borderRadius: '0.25em',
    };
  };

  return (
    <>
      {/* pulse 애니메이션 */}
      <style>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0.5; }
          100% { opacity: 1; }
        }
      `}</style>

      <div style={containerStyle}>

        {/* 왼쪽 skeleton */}
        {type !== 'bar' && <div style={getShapeStyle()} />}

        {/* 텍스트 skeleton */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5em',
          }}
        >
          <div
            style={{
              backgroundColor: ui.skeleton,
              height: '1.25em',
              width: '60%',
              borderRadius: '0.25em',
              animation: 'pulse 1.5s infinite ease-in-out',
            }}
          />

          <div
            style={{
              backgroundColor: ui.skeleton,
              height: '1em',
              width: '40%',
              borderRadius: '0.25em',
              animation: 'pulse 1.5s infinite ease-in-out',
            }}
          />
        </div>

      </div>
    </>
  );
};

/**
 * ListRow에 Loader 서브컴포넌트를 붙여 export
 *
 * 사용 예:
 * ListRow.Loader
 */
export const ListRow = Object.assign(ListRowComponent, { Loader });