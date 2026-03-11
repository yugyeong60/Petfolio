import React, { ReactNode } from 'react';
import { adaptive, ui } from '@/shared/styles/colors';

// ============================================================
// 1. Interfaces (컴포넌트 Props 타입 정의)
// ============================================================

/**
 * Tab 컴포넌트 Props
 * 전체 탭 컨테이너의 동작과 스타일을 제어
 */
export interface TabProps {

  // Tab.Item 컴포넌트들을 children으로 받음
  children: ReactNode;

  // 탭이 변경될 때 호출되는 이벤트
  // index : 선택된 탭 순서
  // key : 필요 시 key값 전달 가능
  onChange: (index: number, key?: string | number) => void;

  // 탭 사이즈
  size?: 'large' | 'small';

  // 탭이 많을 때 가로 스크롤 허용 여부
  fluid?: boolean;

  // 탭 아이템 간 간격(px 기준 → 내부에서 em 변환)
  itemGap?: number;

  // 접근성용 aria-label
  ariaLabel?: string;
}

/**
 * Tab.Item 컴포넌트 Props
 * 각각의 개별 탭 버튼을 구성
 */
export interface TabItemProps {

  // 탭에 표시될 내용 (텍스트, 아이콘 등)
  children: ReactNode;

  // 현재 선택된 탭인지 여부
  selected: boolean;

  // redBean 표시 여부 (알림 점)
  redBean?: boolean;

  // 클릭 이벤트
  // 부모 Tab 컴포넌트에서 자동으로 주입됨
  onClick?: () => void;
}

// ============================================================
// 2. Tab.Item Component
// ============================================================

/**
 * 개별 탭 버튼 컴포넌트
 * Tab 내부에서 사용되는 서브 컴포넌트
 */
const TabItem = ({ children, selected, redBean = false, onClick }: TabItemProps) => {
  return (
    <button
      role="tab"
      aria-selected={selected}

      // redBean이 있을 경우 스크린리더에 알림 제공
      title={redBean ? '(업데이트 있음)' : undefined}

      // 부모(Tab)에서 주입된 클릭 이벤트 실행
      onClick={onClick}

      style={{
        position: 'relative',

        // 기본 버튼 스타일 제거
        background: 'none',
        border: 'none',

        // 선택 여부에 따라 하단 border 표시
        borderBottom: selected
          ? `0.125em solid ${ui.tabText}`
          : '0.125em solid transparent',

        // 선택 상태에 따른 텍스트 색상
        color: selected ? ui.tabText : ui.tabInactive,

        // 선택 시 bold
        fontWeight: selected ? 'bold' : 'normal',

        cursor: 'pointer',

        // 텍스트와 버튼 영역 사이 내부 여백
        padding: '0 0.5em',

        height: '100%',

        // hover / 상태 변화 애니메이션
        transition: 'all 0.2s ease-in-out',

        // fluid 모드에서 글자가 줄어드는 것 방지
        flexShrink: 0,
      }}
    >

      {/* 탭 텍스트 */}
      {children}

      {/* redBean (알림 표시 점) */}
      {redBean && (
        <span
          style={{
            position: 'absolute',

            // 탭 오른쪽 위에 표시
            top: '0.25em',
            right: '-0.25em',

            width: '0.3em',
            height: '0.3em',

            backgroundColor: ui.redBean,
            borderRadius: '50%',
          }}
        />
      )}
    </button>
  );
};

// ============================================================
// 3. Tab Component (탭 컨테이너)
// ============================================================

/**
 * Tab 컨테이너 컴포넌트
 * 여러 개의 Tab.Item을 감싸고
 * 선택 상태 및 이벤트를 관리
 */
const Tab = ({
  children,
  onChange,
  size = 'large',
  fluid = false,
  itemGap,
  ariaLabel,
}: TabProps) => {

  /**
   * itemGap(px)을 em 단위로 변환
   * 디자인 시스템을 em 기반으로 유지하기 위함
   */
  const gapInEm = itemGap ? `${itemGap / 16}em` : undefined;

  /**
   * 탭 사이즈별 스타일 정의
   */
  const sizeStyles = {
    large: {
      fontSize: '1em',
      height: '3em',
    },
    small: {
      fontSize: '0.875em',
      height: '2.5em',
    },
  };

  return (
    <div
      role="tablist"

      // 접근성: 탭 그룹 설명
      aria-label={ariaLabel}

      style={{
        display: 'flex',
        flexDirection: 'row',

        // 탭 사이 간격
        gap: gapInEm,

        // 탭이 많을 때 가로 스크롤
        overflowX: fluid ? 'auto' : 'visible',

        // 줄바꿈 방지
        whiteSpace: fluid ? 'nowrap' : 'normal',

        width: '100%',

        // 탭 컨테이너 하단 구분선
        borderBottom: `0.0625em solid ${adaptive.grey200}`,

        // size에 따른 스타일 적용
        ...sizeStyles[size],

        // 브라우저별 스크롤바 숨김
        msOverflowStyle: 'none',
        scrollbarWidth: 'none',
      }}

      // Webkit(Chrome/Safari) 스크롤바 숨김용 클래스
      className="hide-scrollbar"
    >

      {/* 
        children으로 전달된 Tab.Item을 순회하면서
        클릭 이벤트(onClick)를 자동으로 주입
      */}
      {React.Children.map(children, (child, index) => {

        // child가 ReactElement인지 확인
        if (React.isValidElement<TabItemProps>(child)) {

          return React.cloneElement(child, {

            // 기존 props 유지
            ...child.props,

            // 클릭 시 부모의 onChange 실행
            onClick: () => onChange(index),
          });
        }

        return child;
      })}
    </div>
  );
};

// ============================================================
// 4. Compound Component 패턴
// ============================================================

/**
 * Tab.Item 형태로 사용할 수 있도록
 * Tab 컴포넌트에 Item을 서브컴포넌트로 연결
 *
 * 사용 예
 *
 * <Tab>
 *   <Tab.Item />
 *   <Tab.Item />
 * </Tab>
 */
Tab.Item = TabItem;

export default Tab;