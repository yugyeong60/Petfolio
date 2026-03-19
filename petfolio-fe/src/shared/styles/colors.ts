/**
 * TDS 디자인 토큰 — 컬러 팔레트
 * 각 컴포넌트에서 사용 중인 정확한 hex 값을 등록합니다.
 * 다크모드/테마 전환 시 이 파일만 수정하면 전체 컴포넌트에 반영됩니다.
 */

// ==========================================
// adaptive: 회색 계열 (Grey Scale)
// ==========================================
export const adaptive = {
  grey900: '#0E1116',
  grey800: '#191F28',   // ListHeader, Top — 제목 텍스트
  grey700: '#333D4B',   // NavigationBar, Button(dark) — 강조 텍스트
  grey600: '#4E5968',   // ListHeader, Button(light) — 본문 텍스트
  grey500: '#6B7684',   // ListHeader — 보조 텍스트
  grey400: '#B0B8C1',   // ListHeader — 화살표 색상
  grey300: '#D1D6DB',
  grey200: '#E5E8EB',   // Border, NavigationBar, Tab — 구분선
  grey100: '#F2F4F6',   // Border, Button(dark-weak) — 배경
  grey50: '#F9FAFB',
};

// ==========================================
// ui: 컴포넌트별 고유 색상
// ==========================================
export const ui = {
  tabText: '#333',         // Tab — 선택된 탭 텍스트
  tabInactive: '#8B95A1',  // Tab, NavigationBar — 비활성 텍스트
  skeleton: '#f0f0f0',     // ListRow — 스켈레톤 로더
  redBean: '#FF3B30',      // Tab — 알림 점
  descriptionText: '#8B95A1', // ListHeader — 보조 설명
};

// ==========================================
// colors: 브랜드/테마 색상
// ==========================================
export const colors = {
  // Green (Primary)
  blue600: '#2E7D32',   // Button(primary-weak) 텍스트
  blue500: '#4CAF50',   // Button(primary-fill), Paragraph 링크
  blue100: '#E8F5E9',   // Button(primary-weak) 배경

  // Red
  red600: '#DE3643',    // Button(danger-weak) 텍스트
  red500: '#F04452',    // Button(danger-fill) 배경
  red100: '#FCECEE',    // Button(danger-weak) 배경

  // Neutral
  white: '#FFFFFF',
  black: '#000000',
};
