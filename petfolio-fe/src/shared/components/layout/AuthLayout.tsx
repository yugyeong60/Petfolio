import React from 'react';

/**
 * AuthLayout — 토스/뱅크샐러드 스타일 인증 페이지 컨테이너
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
        background: 'linear-gradient(160deg, #1a1a2e 0%, #16213e 40%, #0f3460 100%)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        fontFamily: '"Pretendard", "Noto Sans KR", -apple-system, sans-serif',
        color: '#ffffff',
      }}>
        {children}
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: '#f5f6f8',
      display: 'flex', flexDirection: 'column',
      fontFamily: '"Pretendard", "Noto Sans KR", -apple-system, sans-serif',
      overflow: 'auto',
    }}>
      {hero && (
        <div style={{
          background: 'linear-gradient(160deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
          borderRadius: '0 0 32px 32px',
          padding: '52px 28px 40px',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', top: '-60px', right: '-60px',
            width: '200px', height: '200px', borderRadius: '50%',
            background: 'rgba(76,217,100,0.05)',
          }} />
          <div style={{
            position: 'absolute', bottom: '-40px', left: '-40px',
            width: '160px', height: '160px', borderRadius: '50%',
            background: 'rgba(123,104,238,0.04)',
          }} />
          {hero}
        </div>
      )}
      <div style={{
        flex: 1, padding: '0 24px 32px',
        marginTop: hero ? '-20px' : '0',
        position: 'relative', zIndex: 1,
      }}>
        {children}
      </div>
    </div>
  );
};

export default AuthLayout;
