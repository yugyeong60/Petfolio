import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';

export const RegisterForm: React.FC = () => {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPw: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const update = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(prev => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPw) { setError('비밀번호가 일치하지 않습니다.'); return; }
    setIsLoading(true);
    await router.replace('/dashboard');
    setIsLoading(false);
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '15px 16px', fontSize: '0.92em', outline: 'none',
    backgroundColor: '#f7f7f9', border: '1.5px solid transparent', borderRadius: '14px',
    color: '#1a1a2e', transition: 'all 0.2s', fontFamily: 'inherit', boxSizing: 'border-box',
  };
  const focusH = (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.style.border = '1.5px solid #7B68EE';
    e.currentTarget.style.background = '#fff';
  };
  const blurH = (e: React.FocusEvent<HTMLInputElement>) => {
    e.currentTarget.style.border = '1.5px solid transparent';
    e.currentTarget.style.background = '#f7f7f9';
  };

  const fields = [
    { key: 'name', placeholder: '이름', type: 'text' },
    { key: 'email', placeholder: '이메일', type: 'email' },
    { key: 'password', placeholder: '비밀번호', type: 'password' },
    { key: 'confirmPw', placeholder: '비밀번호 확인', type: 'password' },
  ];

  return (
    <div style={{
      background: '#ffffff', borderRadius: '24px', padding: '28px 24px',
      boxShadow: '0 2px 16px rgba(0,0,0,0.05)', animation: 'slideUp 0.5s ease-out',
    }}>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {fields.map((f) => (
          <input key={f.key} type={f.type}
            value={form[f.key as keyof typeof form]}
            onChange={update(f.key)}
            placeholder={f.placeholder}
            style={inputStyle}
            onFocus={focusH} onBlur={blurH}
          />
        ))}
        {error && (
          <div style={{
            background: '#fef2f2', borderRadius: '12px', padding: '10px 14px',
            fontSize: '0.82em', color: '#dc2626', textAlign: 'center',
          }}>{error}</div>
        )}
        <button type="submit" disabled={isLoading} style={{
          width: '100%', padding: '16px',
          background: 'linear-gradient(135deg, #7B68EE 0%, #AF52DE 100%)',
          color: '#fff', border: 'none', borderRadius: '14px',
          fontSize: '1em', fontWeight: 700, cursor: 'pointer',
          boxShadow: '0 4px 16px rgba(123,104,238,0.25)',
          transition: 'all 0.2s', fontFamily: 'inherit', marginTop: '8px',
          opacity: isLoading ? 0.7 : 1,
        }}>
          {isLoading ? '가입 중...' : '가입하기'}
        </button>
      </form>
      <div style={{
        textAlign: 'center', marginTop: '18px', paddingTop: '14px',
        borderTop: '1px solid #f0f0f2',
      }}>
        <Link href="/login" style={{ fontSize: '0.82em', color: '#8e8e93', textDecoration: 'none' }}>
          이미 계정이 있으신가요? <span style={{ fontWeight: 700, color: '#7B68EE' }}>로그인</span>
        </Link>
      </div>
    </div>
  );
};

export default RegisterForm;
