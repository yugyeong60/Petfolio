import React, { ReactNode } from 'react';
import { Paragraph } from '@/shared/components/common/Paragraph';

interface SpeechBubbleProps {
  children: ReactNode;
  className?: string;
  borderColor?: string;
  backgroundColor?: string;
}

export const SpeechBubble = ({
  children,
  className = '',
  borderColor = '#4A3C31',
  backgroundColor = '#FFFFFF',
}: SpeechBubbleProps) => {
  return (
    <div className={`relative text-left ${className}`}>
      
      {/* 본체 */}
      <div
        className="rounded-[1.25rem] px-3 py-2.5 lg:px-4 lg:py-3 shadow-md border-2"
        style={{
          borderColor,
          backgroundColor,
        }}
      >
        {children}
      </div>

      {/* ── 꼬리 (외곽선) ── */}
      <div
        className="absolute"
        style={{
          bottom: '-0.875rem', // 14px
          right: '1.625rem',   // 26px
          width: 0,
          height: 0,
          borderLeft: '0.5rem solid transparent',
          borderRight: '0.5rem solid transparent',
          borderTop: `1rem solid ${borderColor}`,
          zIndex: 0,
        }}
      />

      {/* ── 꼬리 (내부) ── */}
      <div
        className="absolute"
        style={{
          bottom: '-0.6875rem', // 11px
          right: '1.75rem',     // 28px
          width: 0,
          height: 0,
          borderLeft: '0.375rem solid transparent',
          borderRight: '0.375rem solid transparent',
          borderTop: `0.8125rem solid ${backgroundColor}`,
          zIndex: 1,
        }}
      />
    </div>
  );
};

export default SpeechBubble;