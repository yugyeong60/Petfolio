import { LoginForm } from '@/features/auth/components/LoginForm';
import { AuthLayout } from '@/shared/components/layout/AuthLayout';

const LoginHero = () => (
  <div style={{ textAlign: 'center', color: '#fff' }}>
    <div style={{
      width: '56px', height: '56px', borderRadius: '16px', margin: '0 auto 16px',
      background: 'linear-gradient(135deg, #4CD964 0%, #34C759 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: '0 6px 24px rgba(76,217,100,0.25)',
    }}>
      <span style={{ fontSize: '1.6em' }}>🐾</span>
    </div>
    <h1 style={{ fontSize: '1.6em', fontWeight: 800, margin: '0 0 6px', letterSpacing: '-0.03em' }}>
      Petfolio
    </h1>
    <p style={{ fontSize: '0.82em', color: 'rgba(255,255,255,0.45)', margin: 0, fontWeight: 400 }}>
      반려동물 가계부에 로그인하세요
    </p>
  </div>
);

export default function LoginPage() {
  return (
    <AuthLayout hero={<LoginHero />}>
      <LoginForm />
    </AuthLayout>
  );
}
