import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Lottie from 'lottie-react';
import { validateEmail, validatePassword, validateName, validateNickname } from '@/features/auth/utils/validation';
import { login } from '@/features/auth/api/login';
import { signup } from '@/features/auth/api/signup';
import { setTokens } from '@/api/tokenManager';
import { ApiError } from '@/api/request';
import { Button } from '@/shared/components/common/Button';
import { Paragraph } from '@/shared/components/common/Paragraph';
import checkedAnimation from '@/shared/components/lottle/Checked.json';

type FieldErrors = Record<string, string>;

const inputStyle = (hasError = false): React.CSSProperties => ({
  width: '100%', padding: '14px 16px', fontSize: '15px', outline: 'none',
  backgroundColor: hasError ? '#fef8f8' : 'var(--color-pet-input-bg)',
  border: hasError ? '1.5px solid #dc2626' : '1.5px solid transparent',
  borderRadius: '14px', color: 'var(--color-pet-text-primary)', transition: 'all 0.2s',
  fontFamily: 'inherit', boxSizing: 'border-box' as const,
});

export default function AuthPage() {
  const router = useRouter();
  const [tab, setTab] = useState<'login' | 'register'>('login');

  // Login state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginErrors, setLoginErrors] = useState<FieldErrors>({});
  const [loginGeneral, setLoginGeneral] = useState('');

  // Register state
  const [regForm, setRegForm] = useState({
    name: '', nickname: '', email: '', password: '', confirmPw: '',
  });
  const [regLoading, setRegLoading] = useState(false);
  const [regErrors, setRegErrors] = useState<FieldErrors>({});
  const [regGeneral, setRegGeneral] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  // Login handlers
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginGeneral('');
    const errors: FieldErrors = {};
    const emailErr = validateEmail(email);
    if (emailErr) errors.email = emailErr;
    const pwErr = validatePassword(password);
    if (pwErr) errors.password = pwErr;
    setLoginErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLoginLoading(true);
    try {
      const res = await login({ email, password });
      setTokens(res.data.accessToken, res.data.refreshToken);
      await router.replace('/home');
    } catch (err) {
      if (err instanceof ApiError) {
        setLoginGeneral(err.data?.message || err.message || '로그인에 실패했습니다.');
      } else {
        setLoginGeneral('네트워크 오류가 발생했습니다.');
      }
    } finally {
      setLoginLoading(false);
    }
  };

  // Register handlers
  const updateReg = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setRegForm(prev => ({ ...prev, [key]: e.target.value }));
    setRegErrors(prev => { const next = { ...prev }; delete next[key]; return next; });
    setRegGeneral('');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setRegGeneral('');
    const errors: FieldErrors = {};
    const nameErr = validateName(regForm.name);
    if (nameErr) errors.name = nameErr;
    const nicknameErr = validateNickname(regForm.nickname);
    if (nicknameErr) errors.nickname = nicknameErr;
    const emailErr = validateEmail(regForm.email);
    if (emailErr) errors.email = emailErr;
    const pwErr = validatePassword(regForm.password);
    if (pwErr) errors.password = pwErr;
    if (!regForm.confirmPw) errors.confirmPw = '비밀번호 확인을 입력해주세요.';
    else if (regForm.password !== regForm.confirmPw) errors.confirmPw = '비밀번호가 일치하지 않습니다.';
    setRegErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setRegLoading(true);
    try {
      await signup({
        name: regForm.name, nickname: regForm.nickname,
        email: regForm.email, password: regForm.password,
      });
      const res = await login({ email: regForm.email, password: regForm.password });
      setTokens(res.data.accessToken, res.data.refreshToken);
      setShowSuccess(true);
      setTimeout(() => router.replace('/home'), 1800);
    } catch (err) {
      if (err instanceof ApiError) {
        setRegGeneral(err.data?.message || err.message || '회원가입에 실패했습니다.');
      } else {
        setRegGeneral('네트워크 오류가 발생했습니다.');
      }
    } finally {
      setRegLoading(false);
    }
  };

  const regFields = [
    { key: 'name', placeholder: '이름', type: 'text' },
    { key: 'nickname', placeholder: '닉네임', type: 'text' },
    { key: 'email', placeholder: '이메일', type: 'text' },
    { key: 'password', placeholder: '비밀번호 (8~20자, 영문+숫자+특수문자 중 2가지)', type: 'password' },
    { key: 'confirmPw', placeholder: '비밀번호 확인', type: 'password' },
  ];

  // 성공 화면
  if (showSuccess) {
    return (
      <div style={{
        position: 'fixed', inset: 0,
        background: 'var(--color-pet-auth-bg)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        fontFamily: '"Pretendard", "Noto Sans KR", -apple-system, sans-serif',
      }}>
        <Lottie animationData={checkedAnimation} loop={false} autoplay renderer={"canvas" as any}
          style={{ width: 140, height: 140, marginBottom: '16px' }} />
        <Paragraph typography="t2" fontWeight="bold" textAlign="center" style={{ marginBottom: 8 }}>
          <Paragraph.Text>가입 완료!</Paragraph.Text>
        </Paragraph>
        <Paragraph typography="t5" color="var(--color-pet-text-warm)" textAlign="center">
          <Paragraph.Text>Petfolio에 오신 것을 환영합니다</Paragraph.Text>
        </Paragraph>
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'var(--color-pet-auth-bg)',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      fontFamily: '"Pretendard", "Noto Sans KR", -apple-system, sans-serif',
      overflow: 'auto',
    }}>
      {/* 상단 Petfolio 타이틀 */}
      <div style={{ paddingTop: '60px', paddingBottom: '24px', textAlign: 'center' }}>
        <Paragraph typography="t2" fontWeight="bold" textAlign="center" style={{ marginBottom: 8, fontSize: '2em' }}>
          <Paragraph.Text>Petfolio</Paragraph.Text>
        </Paragraph>
        <Paragraph typography="t5" color="var(--color-pet-text-secondary)" textAlign="center">
          <Paragraph.Text>반려동물 가계부</Paragraph.Text>
        </Paragraph>
      </div>

      {/* 탭 전환 */}
      <div style={{
        display: 'flex', gap: '0', width: '100%', maxWidth: '400px',
        padding: '0 24px', marginBottom: '24px',
      }}>
        <Button display="block" size="large"
          color={tab === 'login' ? 'primary' : 'dark'}
          variant={tab === 'login' ? 'fill' : 'weak'}
          onClick={() => setTab('login')}
          htmlStyle={{ borderRadius: '14px 0 0 14px' }}>
          로그인
        </Button>
        <Button display="block" size="large"
          color={tab === 'register' ? 'primary' : 'dark'}
          variant={tab === 'register' ? 'fill' : 'weak'}
          onClick={() => setTab('register')}
          htmlStyle={{ borderRadius: '0 14px 14px 0' }}>
          회원가입
        </Button>
      </div>

      {/* 폼 */}
      <div style={{
        width: '100%', maxWidth: '400px', padding: '0 24px', paddingBottom: '48px',
        display: 'flex', flexDirection: 'column', gap: '12px',
      }}>
          {tab === 'login' ? (
            /* ===== 로그인 폼 ===== */
            <form onSubmit={handleLogin} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              <div style={{ marginBottom: '8px' }}>
                <input type="text" value={email}
                  onChange={(e) => { setEmail(e.target.value); setLoginErrors(prev => { const n = {...prev}; delete n.email; return n; }); setLoginGeneral(''); }}
                  placeholder="이메일" style={inputStyle(!!loginErrors.email)}
                />
                {loginErrors.email && (
                  <Paragraph typography="t7" color="#dc2626" style={{ marginTop: '4px', paddingLeft: '4px' }}>
                    <Paragraph.Text>{loginErrors.email}</Paragraph.Text>
                  </Paragraph>
                )}
              </div>
              <div style={{ marginBottom: '8px' }}>
                <input type="password" value={password}
                  onChange={(e) => { setPassword(e.target.value); setLoginErrors(prev => { const n = {...prev}; delete n.password; return n; }); setLoginGeneral(''); }}
                  placeholder="비밀번호" style={inputStyle(!!loginErrors.password)}
                />
                {loginErrors.password && (
                  <Paragraph typography="t7" color="#dc2626" style={{ marginTop: '4px', paddingLeft: '4px' }}>
                    <Paragraph.Text>{loginErrors.password}</Paragraph.Text>
                  </Paragraph>
                )}
              </div>
              {loginGeneral && (
                <Paragraph typography="t7" color="#dc2626" textAlign="center" style={{ padding: '8px 0' }}>
                  <Paragraph.Text>{loginGeneral}</Paragraph.Text>
                </Paragraph>
              )}
              <Button display="block" size="xlarge" color="primary" loading={loginLoading}
                onClick={() => handleLogin({ preventDefault: () => {} } as React.FormEvent)}>
                로그인
              </Button>
              <div style={{ textAlign: 'center', marginTop: '8px' }}>
                <span style={{ fontSize: '14px', color: 'var(--color-pet-text-secondary)', cursor: 'pointer' }}>비밀번호 찾기</span>
              </div>
            </form>
          ) : (
            /* ===== 회원가입 폼 ===== */
            <form onSubmit={handleRegister} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {regFields.map((f) => (
                <div key={f.key} style={{ marginBottom: '8px' }}>
                  <input type={f.type}
                    value={regForm[f.key as keyof typeof regForm]}
                    onChange={updateReg(f.key)}
                    placeholder={f.placeholder}
                    style={inputStyle(!!regErrors[f.key])}
                  />
                  {regErrors[f.key] && (
                    <Paragraph typography="t7" color="#dc2626" style={{ marginTop: '4px', paddingLeft: '4px' }}>
                      <Paragraph.Text>{regErrors[f.key]}</Paragraph.Text>
                    </Paragraph>
                  )}
                </div>
              ))}
              {regGeneral && (
                <Paragraph typography="t7" color="#dc2626" textAlign="center" style={{ padding: '8px 0' }}>
                  <Paragraph.Text>{regGeneral}</Paragraph.Text>
                </Paragraph>
              )}
              <Button display="block" size="xlarge" color="primary" loading={regLoading}
                onClick={() => handleRegister({ preventDefault: () => {} } as React.FormEvent)}>
                가입하기
              </Button>
            </form>
          )}
      </div>
    </div>
  );
}
