import React, { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Lottie from 'lottie-react';
import { validateEmail, validatePassword, validateName, validateNickname } from '@/features/auth/utils/validation';
import { login } from '@/features/auth/api/login';
import { signup } from '@/features/auth/api/signup';
import { sendEmailCode, verifyEmailCode } from '@/features/auth/api/emailVerification';
import { setAccessToken } from '@/api/tokenManager';
import { ApiError } from '@/api/request';
import { Button } from '@/shared/components/common/Button';
import { Badge } from '@/shared/components/common/Badge';
import { Paragraph } from '@/shared/components/common/Paragraph';
import checkedAnimation from '@/shared/components/lottle/Checked.json';

type FieldErrors = Record<string, string>;

const inputClassName = (hasError = false) =>
  `w-full px-4 py-3.5 text-[15px] outline-none rounded-[14px] text-[var(--color-pet-text-primary)] transition-all duration-200 font-[inherit] box-border ${
    hasError
      ? 'bg-[#fef8f8] border-[1.5px] border-[#dc2626]'
      : 'bg-[var(--color-pet-input-bg)] border-[1.5px] border-transparent'
  }`;

export default function AuthPage() {
  const router = useRouter();
  const [tab, setTab] = useState<'login' | 'register'>('login');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginErrors, setLoginErrors] = useState<FieldErrors>({});
  const [loginGeneral, setLoginGeneral] = useState('');

  const [regForm, setRegForm] = useState({
    name: '', nickname: '', email: '', password: '', confirmPw: '', verifyCode: '',
  });
  const [regLoading, setRegLoading] = useState(false);
  const [regErrors, setRegErrors] = useState<FieldErrors>({});
  const [regGeneral, setRegGeneral] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  // 이메일 인증 상태
  const [emailSent, setEmailSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailSending, setEmailSending] = useState(false);
  const [emailVerifying, setEmailVerifying] = useState(false);
  const [emailMsg, setEmailMsg] = useState('');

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
      setAccessToken(res.data.accessToken);
      await router.replace('/home');
    } catch (err) {
      if (err instanceof ApiError) {
        setLoginGeneral(err.getDataMessage() || err.message || '로그인에 실패했습니다.');
      } else {
        setLoginGeneral('네트워크 오류가 발생했습니다.');
      }
    } finally {
      setLoginLoading(false);
    }
  };

  const updateReg = (key: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setRegForm(prev => ({ ...prev, [key]: e.target.value }));
    setRegErrors(prev => { const next = { ...prev }; delete next[key]; return next; });
    setRegGeneral('');
  };

  /** 이메일 인증 코드 발송 */
  const handleSendCode = async () => {
    const emailErr = validateEmail(regForm.email);
    if (emailErr) {
      setRegErrors(prev => ({ ...prev, email: emailErr }));
      return;
    }
    setEmailSending(true);
    setEmailMsg('');
    try {
      await sendEmailCode(regForm.email);
      setEmailSent(true);
      setEmailMsg('인증 코드가 발송되었습니다.');
    } catch (err) {
      if (err instanceof ApiError) {
        setEmailMsg(err.message || '인증 코드 발송에 실패했습니다.');
      } else {
        setEmailMsg('네트워크 오류가 발생했습니다.');
      }
    } finally {
      setEmailSending(false);
    }
  };

  /** 이메일 인증 코드 검증 */
  const handleVerifyCode = async () => {
    if (!regForm.verifyCode) {
      setEmailMsg('인증 코드를 입력해주세요.');
      return;
    }
    setEmailVerifying(true);
    setEmailMsg('');
    try {
      await verifyEmailCode(regForm.email, regForm.verifyCode);
      setEmailVerified(true);
      setEmailMsg('이메일 인증이 완료되었습니다!');
    } catch (err) {
      if (err instanceof ApiError) {
        setEmailMsg(err.message || '인증 코드가 올바르지 않습니다.');
      } else {
        setEmailMsg('네트워크 오류가 발생했습니다.');
      }
    } finally {
      setEmailVerifying(false);
    }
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
    if (!emailVerified) errors.email = '이메일 인증을 완료해주세요.';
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
      setAccessToken(res.data.accessToken);
      setShowSuccess(true);
      setTimeout(() => router.replace('/home'), 1800);
    } catch (err) {
      if (err instanceof ApiError) {
        setRegGeneral(err.getDataMessage() || err.message || '회원가입에 실패했습니다.');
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
    { key: 'password', placeholder: '비밀번호 (8~20자, 영문+숫자+특수문자 중 2가지)', type: 'password' },
    { key: 'confirmPw', placeholder: '비밀번호 확인', type: 'password' },
  ];

  if (showSuccess) {
    return (
      <div className="fixed inset-0 bg-[var(--color-pet-auth-bg)] flex flex-col items-center justify-center font-[Pretendard,'Noto_Sans_KR',-apple-system,sans-serif]">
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
    <div className="fixed inset-0 bg-[var(--color-pet-auth-bg)] flex flex-col items-center font-[Pretendard,'Noto_Sans_KR',-apple-system,sans-serif] overflow-auto">
      {}
      <div className="pt-[60px] pb-6 text-center">
        <Paragraph typography="t2" fontWeight="bold" textAlign="center" style={{ marginBottom: 8, fontSize: '2em' }}>
          <Paragraph.Text>Petfolio</Paragraph.Text>
        </Paragraph>
        <Paragraph typography="t5" color="var(--color-pet-text-secondary)" textAlign="center">
          <Paragraph.Text>반려동물 가계부</Paragraph.Text>
        </Paragraph>
      </div>

      {}
      <div className="flex w-full max-w-[400px] px-6 mb-6">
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

      {}
      <div className="w-full max-w-[400px] px-6 pb-12 flex flex-col gap-3">
          {tab === 'login' ? (

            <form onSubmit={handleLogin} noValidate className="flex flex-col gap-1">
              <div className="mb-2">
                <input type="text" value={email}
                  onChange={(e) => { setEmail(e.target.value); setLoginErrors(prev => { const n = {...prev}; delete n.email; return n; }); setLoginGeneral(''); }}
                  placeholder="이메일" className={inputClassName(!!loginErrors.email)}
                />
                {loginErrors.email && (
                  <Paragraph typography="t7" color="#dc2626" style={{ marginTop: '4px', paddingLeft: '4px' }}>
                    <Paragraph.Text>{loginErrors.email}</Paragraph.Text>
                  </Paragraph>
                )}
              </div>
              <div className="mb-2">
                <input type="password" value={password}
                  onChange={(e) => { setPassword(e.target.value); setLoginErrors(prev => { const n = {...prev}; delete n.password; return n; }); setLoginGeneral(''); }}
                  placeholder="비밀번호" className={inputClassName(!!loginErrors.password)}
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
              <div className="text-center mt-2">
                <span className="text-sm text-[var(--color-pet-text-secondary)] cursor-pointer">비밀번호 찾기</span>
              </div>
            </form>
          ) : (

            <form onSubmit={handleRegister} noValidate className="flex flex-col gap-1">
              {regFields.map((f) => (
                <div key={f.key} className="mb-2">
                  <input type={f.type}
                    value={regForm[f.key as keyof typeof regForm]}
                    onChange={updateReg(f.key)}
                    placeholder={f.placeholder}
                    className={inputClassName(!!regErrors[f.key])}
                  />
                  {regErrors[f.key] && (
                    <Paragraph typography="t7" color="#dc2626" style={{ marginTop: '4px', paddingLeft: '4px' }}>
                      <Paragraph.Text>{regErrors[f.key]}</Paragraph.Text>
                    </Paragraph>
                  )}
                </div>
              ))}

              {/* 이메일 인증 영역 */}
              <div className="mb-2">
                <div className="flex gap-2">
                  <input type="text"
                    value={regForm.email}
                    onChange={updateReg('email')}
                    placeholder="이메일"
                    className={inputClassName(!!regErrors.email)}
                    disabled={emailVerified}
                    style={{ flex: 1 }}
                  />
                  <Button size="large" color={emailVerified ? 'primary' : 'primary'}
                    variant={emailVerified ? 'fill' : 'weak'}
                    loading={emailSending}
                    disabled={emailVerified}
                    onClick={handleSendCode}
                    htmlStyle={{ flexShrink: 0, minWidth: '5em' }}>
                    {emailVerified ? '인증완료' : emailSent ? '재발송' : '인증'}
                  </Button>
                </div>
                {regErrors.email && (
                  <Paragraph typography="t7" color="#dc2626" style={{ marginTop: '4px', paddingLeft: '4px' }}>
                    <Paragraph.Text>{regErrors.email}</Paragraph.Text>
                  </Paragraph>
                )}
              </div>

              {/* 인증 코드 입력 (코드 발송 후 표시) */}
              {emailSent && !emailVerified && (
                <div className="mb-2">
                  <div className="flex gap-2">
                    <input type="text"
                      value={regForm.verifyCode}
                      onChange={updateReg('verifyCode')}
                      placeholder="인증 코드 6자리"
                      maxLength={6}
                      className={inputClassName(false)}
                      style={{ flex: 1 }}
                    />
                    <Button size="large" color="primary"
                      loading={emailVerifying}
                      onClick={handleVerifyCode}
                      htmlStyle={{ flexShrink: 0, minWidth: '5em' }}>
                      확인
                    </Button>
                  </div>
                </div>
              )}

              {/* 이메일 인증 메시지 */}
              {emailMsg && (
                <Paragraph typography="t7"
                  color={emailVerified ? '#16a34a' : '#dc2626'}
                  style={{ paddingLeft: '4px', marginBottom: '4px' }}>
                  <Paragraph.Text>{emailMsg}</Paragraph.Text>
                </Paragraph>
              )}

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
undefined