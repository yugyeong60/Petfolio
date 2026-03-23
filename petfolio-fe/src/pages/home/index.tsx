import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import type { GetServerSideProps } from 'next';
import Lottie from 'lottie-react';
import Card from '@/shared/components/common/Card';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { Badge } from '@/shared/components/common/Badge';
import { ListRow } from '@/shared/components/common/ListRow';
import { useUser } from '@/features/user/context/UserContext';
import happyDogAnimation from '@/shared/components/lottle/Happy Dog.json';
import blinkingKittyAnimation from '@/shared/components/lottle/Blinking Kitty.json';

interface Pet {
  id: number;
  name: string;
  species: string;
  breed: string;
  weight: number;
}

interface DashboardData {
  spendingAnalysis: { mySpending: number; averageSpending: number; topPercentage: number };
  monthlySummary: { totalSpending: number; petCount: number; transactionCount: number };
  ranking: { rank: number; name: string; totalAmount: number }[];
}

interface HomePageProps {
  initialPets: Pet[] | null;
  initialDashboard: DashboardData | null;
}

export const getServerSideProps: GetServerSideProps<HomePageProps> = async () => {
  const base = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');
  let initialPets: Pet[] | null = null;
  let initialDashboard: DashboardData | null = null;
  try {
    const [petRes, dashRes] = await Promise.all([
      fetch(`${base}/api/v1/pets`),
      fetch(`${base}/api/v1/dashboard/summary`),
    ]);
    const [petJson, dashJson] = await Promise.all([petRes.json(), dashRes.json()]);
    initialPets = petJson.data ?? null;
    initialDashboard = dashJson.data ?? null;
  } catch (e) {
    console.error('[SSR] 홈 데이터 로딩 실패:', e);
  }
  return { props: { initialPets, initialDashboard } };
};

export default function HomePage({ initialPets, initialDashboard }: HomePageProps) {
  const router = useRouter();
  const { user } = useUser();
  const [pets, setPets] = useState<Pet[]>(initialPets || []);
  const [dashboard, setDashboard] = useState<DashboardData | null>(initialDashboard);

  // CSR fallback: if SSR didn't provide data
  useEffect(() => {
    if (initialPets && initialDashboard) return;
    const load = async () => {
      try {
        const [petRes, dashRes] = await Promise.all([
          fetch('/api/v1/pets'),
          fetch('/api/v1/dashboard/summary'),
        ]);
        const [petJson, dashJson] = await Promise.all([petRes.json(), dashRes.json()]);
        if (!initialPets && petJson.data) setPets(petJson.data);
        if (!initialDashboard && dashJson.data) setDashboard(dashJson.data);
      } catch (e) {
        console.error('홈 데이터 로딩 실패:', e);
      }
    };
    load();
  }, []);

  const summary = dashboard?.monthlySummary;
  const analysis = dashboard?.spendingAnalysis;
  const ranking = dashboard?.ranking;

  return (
    <div className="max-w-[500px] mx-auto">
      <Box direction="column" gap="medium" fullWidth>

        {/* ─── 인사 ─── */}
        <Paragraph typography="t4" fontWeight="bold" color="var(--color-pet-text)">
          {user ? `${user.nickname}님` : '안녕하세요'} 👋
        </Paragraph>

        {/* ─── 이번 달 총 지출 ─── */}
        <Card elevation="low" radius="large" clickable onClick={() => router.push('/ledger')}>
          <Box
            padding="large"
            direction="column"
            gap="small"
            htmlStyle={{
              background: 'linear-gradient(135deg, var(--color-pet-grad-start), var(--color-pet-grad-end))',
            }}
          >
            <Paragraph typography="st7" color="var(--color-pet-text-sub)">
              3월에 반려동물에 쓴 돈
            </Paragraph>
            <Paragraph typography="t1" fontWeight="bold" color="var(--color-pet-text)">
              {summary ? `₩${summary.totalSpending.toLocaleString()}` : '—'}
            </Paragraph>
            <Box direction="row" gap="large">
              <Paragraph typography="st7" fontWeight="semibold" color="var(--color-pet-text-sub)">
                🐾 {summary?.petCount ?? 0}마리 · 💳 {summary?.transactionCount ?? 0}건
              </Paragraph>
            </Box>
          </Box>
        </Card>

        {/* ─── 반려동물별 지출 ─── */}
        <Card elevation="low" radius="large" withBorder>
          {pets.map((pet, idx) => {
            const amounts = [287300, 198500];
            return (
              <ListRow
                key={pet.id}
                border={idx === 0 ? 'none' : 'indented'}
                withArrow
                withTouchEffect
                onClick={() => router.push('/account')}
                left={
                  <span
                    className="w-10 h-10 rounded-full flex items-center justify-center overflow-hidden shadow-sm"
                    style={{ background: idx === 0 ? 'var(--color-pet-grad-end)' : 'var(--color-pet-badge-bg)' }}
                  >
                    <Lottie
                      animationData={pet.species === 'DOG' ? happyDogAnimation : blinkingKittyAnimation}
                      loop autoplay
                      style={{ width: 36, height: 36 }}
                    />
                  </span>
                }
                contents={
                  <Box direction="column" gap="xsmall">
                    <Paragraph typography="st6" fontWeight="bold" color="var(--color-pet-text)">
                      {pet.name}
                    </Paragraph>
                    <Paragraph typography="st7" color="var(--color-pet-text-sub)">
                      {pet.breed} · {pet.weight}kg
                    </Paragraph>
                  </Box>
                }
                right={
                  <Paragraph typography="st6" fontWeight="bold" color="var(--color-pet-text)">
                    {amounts[idx]?.toLocaleString()}원
                  </Paragraph>
                }
              />
            );
          })}
        </Card>

        {/* ─── 인사이트 ─── */}
        {analysis && (
          <Card elevation="low" radius="large" clickable onClick={() => router.push('/dashboard')}>
            <Box padding="medium" paddingHorizontal="large" direction="row" alignItems="center">
              <Box direction="column" gap="xsmall" htmlStyle={{ flex: 1 }}>
                <Paragraph typography="st6" fontWeight="bold" color="var(--color-pet-text)">
                  📊 상위 {analysis.topPercentage}% 집사예요!
                </Paragraph>
                <Paragraph typography="st7" color="var(--color-pet-text-sub)">
                  평균보다 ₩{(analysis.mySpending - analysis.averageSpending).toLocaleString()} 더 쓰고 있어요
                </Paragraph>
              </Box>
              <Badge size="small" color="blue" variant="fill">
                리포트 →
              </Badge>
            </Box>
          </Card>
        )}

        {/* ─── 랭킹 미리보기 ─── */}
        {ranking && ranking.length > 0 && (
          <Card elevation="low" radius="large" withBorder clickable onClick={() => router.push('/dashboard')}>
            <Box padding="medium" paddingHorizontal="large">
              <Paragraph typography="st6" fontWeight="bold" color="var(--color-pet-text)">
                🏆 이달의 집사 랭킹
              </Paragraph>
            </Box>
            {ranking.slice(0, 3).map((r, idx) => (
              <ListRow
                key={r.rank}
                border={idx === 0 ? 'none' : 'indented'}
                left={
                  <Paragraph typography="t5" fontWeight="bold" color={
                    idx === 0 ? '#FFD700' : idx === 1 ? '#C0C0C0' : '#CD7F32'
                  }>
                    {r.rank}
                  </Paragraph>
                }
                contents={
                  <Paragraph typography="st6" fontWeight="semibold" color="var(--color-pet-text)">
                    {r.name}
                  </Paragraph>
                }
                right={
                  <Paragraph typography="st7" fontWeight="bold" color="var(--color-pet-text-sub)">
                    {r.totalAmount.toLocaleString()}원
                  </Paragraph>
                }
              />
            ))}
          </Card>
        )}

        {/* ─── 빠른 액션 ─── */}
        <Box direction="row" gap="small" fullWidth>
          {[
            { icon: '📊', label: '리포트', path: '/dashboard' },
            { icon: '💊', label: '건강', path: '/health' },
            { icon: '🍖', label: '소모품', path: '/supplies' },
          ].map((action) => (
            <Card key={action.label} elevation="low" radius="large" withBorder clickable
              onClick={() => router.push(action.path)}
              htmlStyle={{ flex: 1 }}
            >
              <Box padding="medium" direction="column" alignItems="center" gap="xsmall">
                <span className="text-xl">{action.icon}</span>
                <Paragraph typography="st7" fontWeight="semibold" color="var(--color-pet-text)">
                  {action.label}
                </Paragraph>
              </Box>
            </Card>
          ))}
        </Box>

      </Box>
    </div>
  );
}
