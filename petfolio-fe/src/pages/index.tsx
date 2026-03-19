import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { SplashContent } from '@/features/auth/components/SplashContent';
import { AuthLayout } from '@/shared/components/layout/AuthLayout';

/**
 * 스플래시 → 토큰이 있으면 /home, 없으면 /login
 */
export default function SplashPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      // mock 인증: 항상 로그인 페이지로 이동
      router.replace('/login');
    }, 1500);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <AuthLayout fullDark>
      <SplashContent statusMessage="잠시만 기다려주세요..." />
    </AuthLayout>
  );
}
