import { RegisterForm } from '@/features/auth/components/RegisterForm';
import { AuthLayout } from '@/shared/components/layout/AuthLayout';

const RegisterHero = () => (
  <div style={{ textAlign: 'center', color: '#fff', animation: 'fadeIn 0.5s ease-out' }}>
    <div style={{
      width: '52px', height: '52px', borderRadius: '15px', margin: '0 auto 14px',
      background: 'linear-gradient(135deg, #7B68EE 0%, #AF52DE 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: '0 6px 20px rgba(123,104,238,0.3)',
    }}>
      <span style={{ fontSize: '1.5em' }}>✨</span>
    </div>
    <h1 style={{ fontSize: '1.5em', fontWeight: 700, margin: '0 0 4px', letterSpacing: '-0.02em' }}>
      회원가입
    </h1>
    <p style={{ fontSize: '0.82em', color: 'rgba(255,255,255,0.5)', margin: 0 }}>
      Petfolio와 함께 시작하세요
    </p>
  </div>
);

export default function RegisterPage() {
  return (
    <AuthLayout hero={<RegisterHero />}>
      <RegisterForm />
    </AuthLayout>
  );
}
