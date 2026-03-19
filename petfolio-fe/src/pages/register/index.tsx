import { useEffect } from 'react';
import { useRouter } from 'next/router';

// 회원가입 페이지는 로그인 페이지로 리다이렉트 (통합 페이지)
export default function RegisterPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace('/login');
  }, [router]);
  return null;
}
