import type { GetServerSideProps } from 'next';
import DashboardPage from '@/pages/dashboard';

interface ReportPageProps {
  initialData: any;
}

export const getServerSideProps: GetServerSideProps<ReportPageProps> = async () => {
  const base = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
  let initialData = null;
  try {
    const res = await fetch(`${base}/api/v1/dashboard/summary`);
    const json = await res.json();
    initialData = json.data ?? null;
  } catch (e) {
    console.error('[SSR] 리포트 데이터 로딩 실패:', e);
  }
  return { props: { initialData } };
};

export default function ReportPage({ initialData }: ReportPageProps) {
  return <DashboardPage initialData={initialData} />;
}