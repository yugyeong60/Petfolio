import React from 'react';
import Lottie from 'lottie-react';
import loadingAnimation from '@/shared/components/lottle/Animation - 1713176146899.json';

/**
 * SplashContent — 연한 갈색 스플래시 + Lottie 로딩
 */
export const SplashContent: React.FC = () => (
  <div style={{
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px',
    animation: 'fadeIn 0.8s ease-out',
  }}>
    {/* Lottie 로딩 애니메이션 */}
    <Lottie animationData={loadingAnimation} loop autoplay renderer={"canvas" as any}
      style={{ width: 120, height: 120 }} />

    {/* 타이틀 */}
    <div style={{ textAlign: 'center' }}>
      <h1 style={{
        fontSize: '2.4em', fontWeight: 800, margin: 0,
        letterSpacing: '-0.03em', color: '#3a2e22',
      }}>
        Petfolio
      </h1>
      <p style={{
        fontSize: '0.85em', color: '#a08c78',
        marginTop: '6px', letterSpacing: '0.08em',
      }}>
        반려동물 가계부
      </p>
    </div>
  </div>
);

export default SplashContent;
