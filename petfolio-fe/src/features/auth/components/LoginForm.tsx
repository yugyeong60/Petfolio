import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

export const LoginForm: React.FC = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    localStorage.setItem('accessToken', 'temp-token');
    await router.replace('/home');
    setIsLoading(false);
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '15px 16px', fontSize: '0.92em', outline: 'none',
    backgroundColor: '#f7f7f9', border: '1.5px solid transparent', borderRadius: '14px',
    color: '#1a1a2e', transition: 'all 0.2s', fontFamily: 'inherit', boxSizing: 'border-box',
  };

  return (
    <div style={{
      background: '#ffffff', borderRadius: '24px', padding: '28px 24px',
      boxShadow: '0 2px 16px rgba(0,0,0,0.05)', animation: 'slideUp 0.5s ease-out',
    }}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="이메일" style={inputStyle}
          onFocus={(e) => { e.currentTarget.style.border = '1.5px solid #4CD964'; e.currentTarget.style.background = '#fff'; }}
          onBlur={(e) => { e.currentTarget.style.border = '1.5px solid transparent'; e.currentTarget.style.background = '#f7f7f9'; }}
        />
        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          placeholder="비밀번호" style={inputStyle}
          onFocus={(e) => { e.currentTarget.style.border = '1.5px solid #4CD964'; e.currentTarget.style.background = '#fff'; }}
          onBlur={(e) => { e.currentTarget.style.border = '1.5px solid transparent'; e.currentTarget.style.background = '#f7f7f9'; }}
        />
        <button type="submit" disabled={isLoading} style={{
          width: '100%', padding: '16px',
          background: 'linear-gradient(135deg, #4CD964 0%, #34C759 100%)',
          color: '#fff', border: 'none', borderRadius: '14px',
          fontSize: '1em', fontWeight: 700, cursor: 'pointer',
          boxShadow: '0 4px 16px rgba(76,217,100,0.25)',
          transition: 'all 0.2s', fontFamily: 'inherit', marginTop: '8px',
          opacity: isLoading ? 0.7 : 1,
        }}>
          {isLoading ? '로그인 중...' : '로그인'}
        </button>
      </form>

      <div style={{
        display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '20px',
        paddingTop: '16px', borderTop: '1px solid #f0f0f2',
      }}>
        <Link href="/register" style={{ fontSize: '0.82em', color: '#8e8e93', textDecoration: 'none' }}>
          회원가입
        </Link>
        <span style={{ fontSize: '0.82em', color: '#e8e8ea' }}>|</span>
        <span style={{ fontSize: '0.82em', color: '#8e8e93', cursor: 'pointer' }}>비밀번호 찾기</span>
      </div>
    </div>
  );
};

export default LoginForm;
