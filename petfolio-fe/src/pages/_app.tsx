import { useState, useEffect } from 'react';
import type { AppProps } from 'next/app';
import { useRouter } from 'next/router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@/shared/styles/globals.css';
import Layout from '@/shared/components/layout/Layout';
import { ThemeProvider } from '@/shared/context/ThemeContext';
import { CategoryProvider } from '@/shared/context/CategoryContext';
import { PetProvider } from '@/features/pet';
import { UserProvider } from '@/features/user/context/UserContext';
import { CardProvider } from '@/features/finance/context/CardContext';
import { ToastProvider } from '@/shared/context/ToastContext';
import { PageSkeletons } from '@/shared/components/skeleton';

const queryClient = new QueryClient();

const NO_LAYOUT_PAGES = ['/', '/login', '/register', '/onboarding', '/onboarding/step1', '/onboarding/step2'];

/* 라우트 → 스켈레톤 매핑 */
const SKELETON_MAP: Record<string, keyof typeof PageSkeletons> = {
  '/home': 'home',
  '/dashboard': 'dashboard',
  '/ledger': 'ledger',
  '/account': 'account',
  '/report': 'report',
  '/mypage': 'mypage',
  '/supplies': 'supplies',
  '/health': 'health',
};

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const noLayout = NO_LAYOUT_PAGES.includes(router.pathname);
  const [mswReady, setMswReady] = useState(false);
  const [navigatingTo, setNavigatingTo] = useState<string | null>(null);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_API_MOCKING === 'enabled') {
      import('@/mock/browser').then(({ worker }) => {
        worker.start({ onUnhandledRequest: 'bypass' }).then(() => {
          setMswReady(true);
        });
      });
    } else {
      setMswReady(true);
    }
  }, []);

  /* 라우트 전환 이벤트: 즉시 스켈레톤 표시 */
  useEffect(() => {
    const handleStart = (url: string) => {
      const path = url.split('?')[0];
      if (SKELETON_MAP[path]) {
        setNavigatingTo(path);
      }
    };
    const handleComplete = () => setNavigatingTo(null);
    const handleError = () => setNavigatingTo(null);

    router.events.on('routeChangeStart', handleStart);
    router.events.on('routeChangeComplete', handleComplete);
    router.events.on('routeChangeError', handleError);

    return () => {
      router.events.off('routeChangeStart', handleStart);
      router.events.off('routeChangeComplete', handleComplete);
      router.events.off('routeChangeError', handleError);
    };
  }, [router]);

  if (!mswReady) return null;

  /* 전환 중이면 스켈레톤 오버레이 */
  const skeletonKey = navigatingTo ? SKELETON_MAP[navigatingTo] : null;
  const SkeletonComponent = skeletonKey ? PageSkeletons[skeletonKey] : null;

  return (
    <ToastProvider>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <UserProvider>
          <CategoryProvider>
            <PetProvider>
              <CardProvider>
                {noLayout ? (
                  <>
                    {SkeletonComponent && (
                      <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'var(--color-pet-layout-bg, #FFFAF5)' }}>
                        <SkeletonComponent />
                      </div>
                    )}
                    <Component {...pageProps} />
                  </>
                ) : (
                  <Layout>
                    {SkeletonComponent ? (
                      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, minHeight: 'calc(100vh - 120px)', zIndex: 40, background: 'var(--color-pet-layout-bg, #FFFAF5)' }}>
                        <SkeletonComponent />
                      </div>
                    ) : (
                      <Component {...pageProps} />
                    )}
                  </Layout>
                )}
              </CardProvider>
            </PetProvider>
          </CategoryProvider>
        </UserProvider>
      </ThemeProvider>
    </QueryClientProvider>
    </ToastProvider>
  );
}
