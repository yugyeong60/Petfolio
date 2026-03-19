import type { AppProps } from 'next/app';
import { useRouter } from 'next/router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import '@/shared/styles/globals.css';
import Layout from '@/shared/components/layout/Layout';
import { ThemeProvider } from '@/shared/context/ThemeContext';

const queryClient = new QueryClient();

/** Layout을 적용하지 않을 페이지 경로 (인증 관련) */
const NO_LAYOUT_PAGES = ['/', '/login', '/register', '/dashboard', '/onboarding'];

export default function App({ Component, pageProps }: AppProps) {
  const router = useRouter();
  const noLayout = NO_LAYOUT_PAGES.includes(router.pathname);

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
