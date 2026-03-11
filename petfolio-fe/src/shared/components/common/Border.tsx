import React from 'react';
import { adaptive } from '@/shared/styles/colors';

export interface BorderProps {
  /**
   * Border 컴포넌트의 형태를 결정합니다.
   * @default 'full'
   */
  variant?: 'full' | 'padding24' | 'height16';
  
  /**
   * variant 속성이 'height16'일 때 높이를 커스텀
   */
  height?: string;
}

export const Border: React.FC<BorderProps> = ({
  variant = 'full',
  height,
}) => {
  // 얇은 선(full, padding24)에 공통으로 적용될 스타일 (1px = 약 0.0625em)
  const lineStyle: React.CSSProperties = {
    height: '0.0625em', 
    backgroundColor: adaptive.grey200, // 범용적인 연한 회색 (디자인 시스템에 맞춰 수정 가능)
    width: '100%',
  };

  // 전체 너비 선
  if (variant === 'full') {
    return <div style={lineStyle} />;
  }

  // 양쪽 여백이 있는 선 (24px = 1.5em)
  if (variant === 'padding24') {
    return (
      <div style={{ padding: '0 1.5em' }}>
        <div style={lineStyle} />
      </div>
    );
  }

  // 구간을 나누는 굵은 여백 (16px = 1em)
  if (variant === 'height16') {
    return (
      <div
        style={{
          height: height ? height : '1em', // 커스텀 height가 없으면 기본 1em 적용
          backgroundColor: adaptive.grey100, // 구간 나누기용 회색 배경
          width: '100%',
        }}
      />
    );
  }

  return null;
};

export default Border;