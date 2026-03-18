import { useEffect } from 'react';
import { useRouter } from 'next/router';

/**
 * /dashboard → /home 리다이렉트
 */
export default function DashboardRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace('/home'); }, [router]);
  return null;
}
