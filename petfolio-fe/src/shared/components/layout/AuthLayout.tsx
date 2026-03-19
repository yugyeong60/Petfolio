import React from 'react';

/**
 * AuthLayout — 연한 갈색 톤 통합 인증 레이아웃
 */
interface AuthLayoutProps {
  children: React.ReactNode;
  hero?: React.ReactNode;
  fullDark?: boolean;
}

export const AuthLayout: React.FC<AuthLayoutProps> = ({ children, hero, fullDark = false }) => {
  if (fullDark) {
    return (
      <div style={{
        position: 'fixed', inset: 0,
        background: 'linear-gradient(160deg, #fdf6ee 0%, #f5ece0 40%, #efe4d6 100%)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        fontFamily: '"Pretendard", "Noto Sans KR", -apple-system, sans-serif',
        color: '#3a2e22',
      }}>
        {children}
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: '#fdf6ee',
      display: 'flex', flexDirection: 'column',
      justifyContent: 'center',
      fontFamily: '"Pretendard", "Noto Sans KR", -apple-system, sans-serif',
      overflow: 'auto',
    }}>
      {hero && (
        <div style={{
          background: 'linear-gradient(160deg, #f5ece0 0%, #efe4d6 50%, #e8d9c8 100%)',
          borderRadius: '24px',
          padding: '36px 28px 28px',
          margin: '0 24px 0',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', top: '-60px', right: '-60px',
            width: '200px', height: '200px', borderRadius: '50%',
            background: 'rgba(193, 154, 107, 0.1)',
          }} />
          <div style={{
            position: 'absolute', bottom: '-40px', left: '-40px',
            width: '160px', height: '160px', borderRadius: '50%',
            background: 'rgba(193, 154, 107, 0.06)',
          }} />
          {hero}
        </div>
      )}
      <div style={{
        padding: '0 24px 32px',
        marginTop: hero ? '0' : '0',
        position: 'relative', zIndex: 1,
      }}>
        {children}
      </div>
    </div>
  );
};

export default AuthLayout;
