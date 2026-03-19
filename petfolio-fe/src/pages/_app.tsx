import { useState, useEffect } from 'react';
import type { AppProps } from 'next/app';
import { useRouter } from 'next/router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@/shared/styles/globals.css';
import Layout from '@/shared/components/layout/Layout';
import { ThemeProvider } from '@/shared/context/ThemeContext';

const queryClient = new QueryClient();

/** Layout을 적용하지 않을 페이지 경로 (인증 관련) */
const NO_LAYOUT_PAGES = ['/', '/login', '/register', '/onboarding', '/onboarding/step1', '/onboarding/step2'];

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const noLayout = NO_LAYOUT_PAGES.includes(router.pathname);
  const [mswReady, setMswReady] = useState(false);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_API_MOCKING === 'enabled') {
      import('@/mock/browser').then(({ worker }) => {
        worker.start({ onUnhandledRequest: 'bypass' }).then(() => {
          console.log('[MSW] Mock Service Worker started');
          setMswReady(true);
        });
      });
    } else {
      setMswReady(true);
    }
  }, []);

  if (!mswReady) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        {noLayout ? (
          <Component {...pageProps} />
        ) : (
          <Layout>
            <Component {...pageProps} />
          </Layout>
        )}
      </ThemeProvider>
    </QueryClientProvider>
  );
}
