import React from 'react';

/**
 * SplashContent — 뱅크샐러드 스타일 스플래시
 * 다크 풀스크린 + 로고 + 로딩
 */
export const SplashContent: React.FC<{ statusMessage?: string }> = ({ statusMessage = '' }) => (
  <div style={{
    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px',
    animation: 'fadeIn 0.8s ease-out',
  }}>
    {/* 로고 원형 */}
    <div style={{
      width: '80px', height: '80px', borderRadius: '20px',
      background: 'linear-gradient(135deg, #4CD964 0%, #34C759 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: '0 8px 32px rgba(76,217,100,0.3)',
      animation: 'scaleUp 0.6s ease-out',
    }}>
      <span style={{ fontSize: '2em' }}>🐾</span>
    </div>

    {/* 타이틀 */}
    <div style={{ textAlign: 'center' }}>
      <h1 style={{
        fontSize: '2em', fontWeight: 700, margin: 0,
        letterSpacing: '-0.03em',
        background: 'linear-gradient(135deg, #ffffff 0%, #e0e0e0 100%)',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
      }}>
        Petfolio
      </h1>
      <p style={{
        fontSize: '0.85em', color: 'rgba(255,255,255,0.5)',
        marginTop: '6px', letterSpacing: '0.08em',
      }}>
        반려동물 가계부
      </p>
    </div>

    {/* 로딩 스피너 */}
    <div style={{ display: 'flex', gap: '8px', marginTop: '32px' }}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{
          width: '8px', height: '8px', borderRadius: '50%',
          backgroundColor: '#4CD964',
          animation: `pulse 1.4s ease-in-out ${i * 0.2}s infinite`,
        }} />
      ))}
    </div>

    {/* 상태 메시지 */}
    {statusMessage && (
      <span style={{
        fontSize: '0.78em', color: 'rgba(255,255,255,0.4)',
        marginTop: '4px',
      }}>
        {statusMessage}
      </span>
    )}
  </div>
);

export default SplashContent;
