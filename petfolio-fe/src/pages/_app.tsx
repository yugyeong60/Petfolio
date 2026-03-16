import type { AppProps } from 'next/app';
import '@/shared/styles/globals.css';
import Layout from '@/shared/components/layout/Layout';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <Layout>
      <Component {...pageProps} />
    </Layout>
  );
}
