import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Lottie from 'lottie-react';
import Image from 'next/image';
import Card from '@/shared/components/common/Card';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { Badge } from '@/shared/components/common/Badge';
import { useUser } from '@/features/user/context/UserContext';
import etcImg from '@/shared/components/ui/category/etc.png';
import firstAnimation from '@/shared/components/lottle/first.json';
import secondAnimation from '@/shared/components/lottle/second.json';
import thirdAnimation from '@/shared/components/lottle/third.json';
import account1stImg from '@/shared/components/ui/account/account_1st.png';
import hospitalImg from '@/shared/components/ui/category/hospital.png';
import suppliesImg from '@/shared/components/ui/category/supplies.png';

/* ─── 타입 정의 ─── */
interface MonthlySummary {
  yearMonth: string;
  monthlyTotalExpense: number;
  categoryExpenses: { id: number; name: string; amount: number }[];
  petExpenses: { id: number; name: string; amount: number }[];
  commonExpense: number;
}

interface RankMember {
  userId: number;
  name: string;
  nickname: string;
  profileImageUrl: string;
  totalAmount: number;
  rank: number;
}

export default function HomePage() {
  const router = useRouter();
  const { user } = useUser();

  const [monthlySummary, setMonthlySummary] = useState<MonthlySummary | null>(null);
  const [ranking, setRanking] = useState<RankMember[]>([]);

  useEffect(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    const load = async () => {
      try {
        const [summaryRes, rankRes] = await Promise.all([
          fetch(`/api/v1/dashboard/monthly/summary?year=${year}&month=${month}`),
          fetch('/api/v1/dashboard/members/rank'),
        ]);
        const [summaryJson, rankJson] = await Promise.all([
          summaryRes.json(),
          rankRes.json(),
        ]);
        if (summaryJson.data) setMonthlySummary(summaryJson.data);
        if (rankJson.data) setRanking(rankJson.data);
      } catch (e) {
        console.error('홈 데이터 로딩 실패:', e);
      }
    };
    load();
  }, []);

  const totalExpense = monthlySummary?.monthlyTotalExpense ?? 0;
  const sortedRanking = [...ranking].sort((a, b) => a.rank - b.rank);

  return (
    <div className="max-w-[500px] mx-auto">
      <Box direction="column" gap="medium" fullWidth>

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
              {monthlySummary?.yearMonth ? `${parseInt(monthlySummary.yearMonth.split('-')[1])}월에 반려동물에 쓴 돈` : '이번 달 반려동물에 쓴 돈'}
            </Paragraph>
            <Paragraph typography="t1" fontWeight="bold" color="var(--color-pet-text)">
              {totalExpense > 0 ? `₩${totalExpense.toLocaleString()}` : '—'}
            </Paragraph>
            <Box direction="row" gap="large">
              <Paragraph typography="st7" fontWeight="semibold" color="var(--color-pet-text-sub)">
                {monthlySummary?.petExpenses.length ?? 0}마리 · {monthlySummary?.categoryExpenses.length ?? 0}개 카테고리
              </Paragraph>
            </Box>
          </Box>
        </Card>

        {/* ─── 인사이트 ─── */}
        {monthlySummary && (
          <Card elevation="low" radius="large" clickable onClick={() => router.push('/dashboard')}>
            <Box padding="medium" paddingHorizontal="large" direction="row" alignItems="center">
              <Box direction="column" gap="xsmall" htmlStyle={{ flex: 1 }}>
                <Paragraph typography="st6" fontWeight="bold" color="var(--color-pet-text)">
                  <span className="inline-flex items-center gap-1"><Image src={account1stImg} alt="" width={40} height={40} className="object-contain" /> 이번 달 총 ₩{totalExpense.toLocaleString()} 지출</span>
                </Paragraph>
                <Paragraph typography="st7" color="var(--color-pet-text-sub)">
                  공통 지출 ₩{(monthlySummary.commonExpense ?? 0).toLocaleString()} 포함
                </Paragraph>
              </Box>
              <Badge size="small" color="blue" variant="fill">
                리포트 →
              </Badge>
            </Box>
          </Card>
        )}

        {/* ─── 랭킹 미리보기 (포디움) ─── */}
        {sortedRanking.length > 0 && (
          <Card elevation="low" radius="large" withBorder clickable onClick={() => router.push('/dashboard')}>
            <div className="flex items-end justify-center gap-2 px-5 pb-5 pt-4">
              {/* 2등 */}
              {sortedRanking[1] && (
                <div className="flex flex-col items-center flex-1">
                  <Lottie animationData={secondAnimation} loop autoplay style={{ width: 56, height: 56 }} />
                  <span className="text-[0.78rem] font-bold mt-1" style={{ color: '#A0A0A0' }}>{sortedRanking[1].nickname}</span>
                  <span className="text-[0.68rem] font-semibold" style={{ color: 'var(--color-pet-text-muted, #b0a090)' }}>{sortedRanking[1].totalAmount.toLocaleString()}원</span>
                </div>
              )}
              {/* 1등 */}
              {sortedRanking[0] && (
                <div className="flex flex-col items-center flex-1">
                  <Lottie animationData={firstAnimation} loop autoplay style={{ width: 80, height: 80 }} />
                  <span className="text-[0.85rem] font-bold mt-1" style={{ color: '#FFD700' }}>{sortedRanking[0].nickname}</span>
                  <span className="text-[0.7rem] font-semibold" style={{ color: 'var(--color-pet-text-muted, #b0a090)' }}>{sortedRanking[0].totalAmount.toLocaleString()}원</span>
                </div>
              )}
              {/* 3등 */}
              {sortedRanking[2] && (
                <div className="flex flex-col items-center flex-1">
                  <Lottie animationData={thirdAnimation} loop autoplay style={{ width: 56, height: 56 }} />
                  <span className="text-[0.78rem] font-bold mt-1" style={{ color: '#CD7F32' }}>{sortedRanking[2].nickname}</span>
                  <span className="text-[0.68rem] font-semibold" style={{ color: 'var(--color-pet-text-muted, #b0a090)' }}>{sortedRanking[2].totalAmount.toLocaleString()}원</span>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* ─── 빠른 액션 ─── */}
        <Box direction="row" gap="small" fullWidth>
          {[
            { img: etcImg, label: '리포트', path: '/dashboard' },
            { img: hospitalImg, label: '건강', path: '/health' },
            { img: suppliesImg, label: '소모품', path: '/supplies' },
          ].map((action) => (
            <Card key={action.label} elevation="low" radius="large" withBorder clickable
              onClick={() => router.push(action.path)}
              htmlStyle={{ flex: 1 }}
            >
              <Box padding="medium" direction="column" alignItems="center" gap="xsmall">
                <Image src={action.img} alt={action.label} width={28} height={28} className="object-contain" />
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
