import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Lottie from 'lottie-react';
import { validateEmail, validatePassword } from '@/features/auth/utils/validation';
import { login } from '@/features/auth/api/login';
import { setTokens } from '@/api/tokenManager';
import { ApiError } from '@/api/request';
import { Button } from '@/shared/components/common/Button';
import { Paragraph } from '@/shared/components/common/Paragraph';
import happyDogAnimation from '@/shared/components/lottle/Happy Dog.json';

type FieldErrors = Record<string, string>;

const inputStyle = (hasError = false): React.CSSProperties => ({
  width: '100%', padding: '14px 16px', fontSize: '15px', outline: 'none',
  backgroundColor: hasError ? '#fef8f8' : '#f7f5f2',
  border: hasError ? '1.5px solid #dc2626' : '1.5px solid transparent',
  borderRadius: '12px', color: '#3a2e22', transition: 'all 0.2s',
  fontFamily: 'inherit', boxSizing: 'border-box' as const,
});

export const LoginForm: React.FC = () => {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState('');

  const clearFieldError = (key: string) => {
    setFieldErrors(prev => { const next = { ...prev }; delete next[key]; return next; });
    setGeneralError('');
  };

  const validateAll = (): boolean => {
    const errors: FieldErrors = {};
    const emailErr = validateEmail(email);
    if (emailErr) errors.email = emailErr;
    const pwErr = validatePassword(password);
    if (pwErr) errors.password = pwErr;
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError('');
    if (!validateAll()) return;
    setIsLoading(true);
    try {
      const res = await login({ email, password });
      setTokens(res.data.accessToken, res.data.refreshToken);
      await router.replace('/home');
    } catch (err) {
      if (err instanceof ApiError) {
        setGeneralError(err.getDataMessage() || err.message || '로그인에 실패했습니다.');
      } else {
        setGeneralError('네트워크 오류가 발생했습니다.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{
      background: '#ffffff', borderRadius: '24px', padding: '28px 24px',
      boxShadow: '0 2px 16px rgba(58,46,34,0.06)', animation: 'slideUp 0.5s ease-out',
    }}>
      <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {/* 이메일 */}
        <div style={{ marginBottom: '8px' }}>
          <input type="text" value={email}
            onChange={(e) => { setEmail(e.target.value); clearFieldError('email'); }}
            placeholder="이메일" style={inputStyle(!!fieldErrors.email)}
          />
          {fieldErrors.email && (
            <Paragraph typography="t7" color="#dc2626" style={{ marginTop: '4px', paddingLeft: '4px' }}>
              <Paragraph.Text>{fieldErrors.email}</Paragraph.Text>
            </Paragraph>
          )}
        </div>

        {/* 비밀번호 */}
        <div style={{ marginBottom: '8px' }}>
          <input type="password" value={password}
            onChange={(e) => { setPassword(e.target.value); clearFieldError('password'); }}
            placeholder="비밀번호" style={inputStyle(!!fieldErrors.password)}
          />
          {fieldErrors.password && (
            <Paragraph typography="t7" color="#dc2626" style={{ marginTop: '4px', paddingLeft: '4px' }}>
              <Paragraph.Text>{fieldErrors.password}</Paragraph.Text>
            </Paragraph>
          )}
        </div>

        {generalError && (
          <Paragraph typography="t7" color="#dc2626" textAlign="center" style={{ padding: '8px 0' }}>
            <Paragraph.Text>{generalError}</Paragraph.Text>
          </Paragraph>
        )}

        <Button display="block" size="xlarge" color="primary" loading={isLoading}
          onClick={() => handleSubmit({ preventDefault: () => {} } as React.FormEvent)}>
          로그인
        </Button>
      </form>

      <div style={{
        display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '20px',
        paddingTop: '16px', borderTop: '1px solid #f0ebe5',
      }}>
        <Link href="/register" style={{ fontSize: '0.82em', color: '#a08c78', textDecoration: 'none' }}>
          회원가입
        </Link>
        <span style={{ fontSize: '0.82em', color: '#e0d8cf' }}>|</span>
        <span style={{ fontSize: '0.82em', color: '#a08c78', cursor: 'pointer' }}>비밀번호 찾기</span>
      </div>
    </div>
  );
};

export default LoginForm;
