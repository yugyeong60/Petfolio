import React, { useEffect } from 'react';
import { adaptive, colors, ui } from '@/shared/styles/colors';
import type { InitialAccessoryButton, NavigationBarOptions } from './types';

/**
 * [2단계: 내비게이션 바 부품 만들기 (Component)]
 * 위에서 정한 약속들을 바탕으로 실제 화면에 그려질 '틀'을 만듭니다.
 */
const NavigationBar: React.FC<NavigationBarOptions> = ({
  withBackButton = false,
  withHomeButton = false,
  initialAccessoryButton,
  title = '',
  onBackClick,
  onHomeClick,
  onAccessoryClick,
  backIcon = <span style={styles.iconPlaceholder}>&lt;</span>,
  homeIcon = <span style={styles.iconPlaceholder}>🏠</span>,
  moreIcon = <span>···</span>,
  closeIcon = <span>✕</span>,
}) => {
  
  // 외부(토스 앱 등)와 통신하거나 특수한 이벤트를 감시할 때 사용하는 기능
  useEffect(() => {
    if (initialAccessoryButton && onAccessoryClick) {
      // 나중에 실제 토스 환경에서 '버튼 눌림' 신호를 감지하는 로직이 들어갈 자리입니다.
      const handleAccessoryEvent = () => onAccessoryClick(initialAccessoryButton.id);
    }
  }, [initialAccessoryButton, onAccessoryClick]);

  return (
    <nav style={styles.navContainer}>
      {/* 2-A. 좌측 영역: 뒤로가기 및 홈 버튼 배치 */}
      <div style={styles.leftSection}>
        {withBackButton && (
          <button style={styles.iconButton} onClick={onBackClick}>
            {backIcon}
          </button>
        )}
        {withHomeButton && (
          <button style={styles.iconButton} onClick={onHomeClick}>
            {homeIcon}
          </button>
        )}
      </div>

      {/* 2-B. 중앙 영역: 페이지 제목 */}
      <div style={styles.centerSection}>
        <span style={styles.titleText}>{title}</span>
      </div>

      {/* 2-C. 우측 영역: 커스텀 버튼 1개 + 기본 닫기/더보기 버튼 */}
      <div style={styles.rightSection}>
        {initialAccessoryButton && (
          <button 
            style={styles.iconButton} 
            onClick={() => onAccessoryClick && onAccessoryClick(initialAccessoryButton.id)}
          >
            <span style={styles.iconPlaceholder}>{initialAccessoryButton.icon.name}</span>
          </button>
        )}
        
        {/* 모든 페이지에 공통으로 들어가는 토스 기본 컨트롤 */}
        <div style={styles.defaultControls}>
          <button style={styles.iconButton}>{moreIcon}</button>
          <button style={styles.iconButton}>{closeIcon}</button>
        </div>
      </div>
    </nav>
  );
};

/**
 * [3단계: 디자인 규칙 (Styles)]
 * 부품의 크기, 색상, 간격 등을 결정합니다. 'em' 단위를 써서 크기가 유연합니다.
 */
const styles: { [key: string]: React.CSSProperties } = {
  navContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    height: '3.5em',                // 기준 폰트의 3.5배 높이
    padding: '0 1em',
    backgroundColor: colors.white,
    borderBottom: `0.0625em solid ${adaptive.grey200}`, // 얇은 구분선
    boxSizing: 'border-box',
    position: 'sticky',             // 스크롤 내려도 상단에 고정
    top: 0,
    zIndex: 1000,
  },
  leftSection: { display: 'flex', alignItems: 'center', gap: '0.5em', flex: 1 },
  centerSection: { display: 'flex', justifyContent: 'center', flex: 2 },
  titleText: {
    fontSize: '1.125em',            // 제목은 조금 더 크게
    fontWeight: 600,                // 굵게
    color: adaptive.grey700,               // 토스 전용 어두운 회색
  },
  rightSection: { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.75em', flex: 1 },
  iconButton: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    display: 'flex',
    fontSize: '1.25em',             // 아이콘 크기
    color: ui.tabInactive,               // 가이드에 따른 모노톤(회색) 적용
  },
  defaultControls: {
    display: 'flex',
    paddingLeft: '0.5em',
    borderLeft: `0.0625em solid ${adaptive.grey200}`, // 기본 버튼들은 왼쪽 선으로 구분
  }
};

/**
 * [4단계: 실제 화면 조립 (App)]
 * 위에서 만든 'NavigationBar' 부품을 가져와서 실제로 사용하는 메인 화면입니다.
 */
export default NavigationBar;