import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Lottie from 'lottie-react';
import { signup } from '@/features/auth/api/signup';
import { login } from '@/features/auth/api/login';
import { setTokens } from '@/api/tokenManager';
import { ApiError } from '@/api/request';
import { Button } from '@/shared/components/common/Button';
import { Paragraph } from '@/shared/components/common/Paragraph';
import checkedAnimation from '@/shared/components/lottle/Checked.json';
import {
  validateEmail, validatePassword, validateName, validateNickname,
} from '@/features/auth/utils/validation';

type FieldErrors = Record<string, string>;

const inputStyle = (hasError = false): React.CSSProperties => ({
  width: '100%', padding: '14px 16px', fontSize: '15px', outline: 'none',
  backgroundColor: hasError ? '#fef8f8' : '#f7f5f2',
  border: hasError ? '1.5px solid #dc2626' : '1.5px solid transparent',
  borderRadius: '12px', color: '#3a2e22', transition: 'all 0.2s',
  fontFamily: 'inherit', boxSizing: 'border-box' as const,
});

export const RegisterForm: React.FC = () => {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '', nickname: '', email: '', password: '', confirmPw: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const update = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [key]: e.target.value }));
    setFieldErrors(prev => { const next = { ...prev }; delete next[key]; return next; });
    setGeneralError('');
  };

  const validateAll = (): boolean => {
    const errors: FieldErrors = {};
    const nameErr = validateName(form.name);
    if (nameErr) errors.name = nameErr;
    const nicknameErr = validateNickname(form.nickname);
    if (nicknameErr) errors.nickname = nicknameErr;
    const emailErr = validateEmail(form.email);
    if (emailErr) errors.email = emailErr;
    const pwErr = validatePassword(form.password);
    if (pwErr) errors.password = pwErr;
    if (!form.confirmPw) {
      errors.confirmPw = '비밀번호 확인을 입력해주세요.';
    } else if (form.password !== form.confirmPw) {
      errors.confirmPw = '비밀번호가 일치하지 않습니다.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneralError('');
    if (!validateAll()) return;
    setIsLoading(true);
    try {
      await signup({
        name: form.name, nickname: form.nickname,
        email: form.email, password: form.password,
      });
      const res = await login({ email: form.email, password: form.password });
      setTokens(res.data.accessToken, res.data.refreshToken);

      // 성공 애니메이션 표시 후 이동
      setShowSuccess(true);
      setTimeout(() => {
        router.replace('/home');
      }, 1800);
    } catch (err) {
      if (err instanceof ApiError) {
        setGeneralError(err.getDataMessage() || err.message || '회원가입에 실패했습니다.');
      } else {
        setGeneralError('네트워크 오류가 발생했습니다.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const fields = [
    { key: 'name', placeholder: '이름', type: 'text' },
    { key: 'nickname', placeholder: '닉네임', type: 'text' },
    { key: 'email', placeholder: '이메일', type: 'text' },
    { key: 'password', placeholder: '비밀번호 (8~20자, 영문+숫자+특수문자 중 2가지)', type: 'password' },
    { key: 'confirmPw', placeholder: '비밀번호 확인', type: 'password' },
  ];

  // 성공 애니메이션 화면
  if (showSuccess) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', padding: '60px 24px', animation: 'fadeIn 0.3s ease-out',
      }}>
        <Lottie animationData={checkedAnimation} loop={false} autoplay renderer={"canvas" as any}
          style={{ width: 120, height: 120, marginBottom: '16px' }} />
        <Paragraph typography="t2" fontWeight="bold" textAlign="center" style={{ marginBottom: 8 }}>
          <Paragraph.Text>가입 완료!</Paragraph.Text>
        </Paragraph>
        <Paragraph typography="t5" color="#a08c78" textAlign="center">
          <Paragraph.Text>Petfolio에 오신 것을 환영합니다</Paragraph.Text>
        </Paragraph>
      </div>
    );
  }

  return (
    <div style={{
      background: '#ffffff', borderRadius: '24px', padding: '28px 24px',
      boxShadow: '0 2px 16px rgba(58,46,34,0.06)', animation: 'slideUp 0.5s ease-out',
    }}>
      <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {fields.map((f) => (
          <div key={f.key} style={{ marginBottom: '8px' }}>
            <input type={f.type}
              value={form[f.key as keyof typeof form]}
              onChange={update(f.key)}
              placeholder={f.placeholder}
              style={inputStyle(!!fieldErrors[f.key])}
            />
            {fieldErrors[f.key] && (
              <Paragraph typography="t7" color="#dc2626" style={{ marginTop: '4px', paddingLeft: '4px' }}>
                <Paragraph.Text>{fieldErrors[f.key]}</Paragraph.Text>
              </Paragraph>
            )}
          </div>
        ))}
        {generalError && (
          <Paragraph typography="t7" color="#dc2626" textAlign="center" style={{ padding: '8px 0' }}>
            <Paragraph.Text>{generalError}</Paragraph.Text>
          </Paragraph>
        )}
        <Button display="block" size="xlarge" color="primary" loading={isLoading}
          onClick={() => handleSubmit({ preventDefault: () => {} } as React.FormEvent)}>
          가입하기
        </Button>
      </form>
      <div style={{
        textAlign: 'center', marginTop: '18px', paddingTop: '14px',
        borderTop: '1px solid #f0ebe5',
      }}>
        <Link href="/login" style={{ fontSize: '0.82em', color: '#a08c78', textDecoration: 'none' }}>
          이미 계정이 있으신가요? <span style={{ fontWeight: 700, color: '#4CAF50' }}>로그인</span>
        </Link>
      </div>
    </div>
  );
};

export default RegisterForm;
