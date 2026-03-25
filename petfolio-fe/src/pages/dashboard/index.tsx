import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Tab from '@/shared/components/common/Tab';
import Card from '@/shared/components/common/Card';
import { Box } from '@/shared/components/common/Box';
import { Paragraph } from '@/shared/components/common/Paragraph';
import { Button } from '@/shared/components/common/Button';
import { request } from '@/api/request';
import { SummaryCard } from '@/features/finance/components/SummaryCard';
import { CategorySpendingSection } from '@/features/finance/components/CategorySpendingSection';
import { SpendingComparisonSection } from '@/features/finance/components/SpendingComparisonSection';
import { RankingSection } from '@/features/finance/components/RankingSection';
import { useToast } from '@/shared/context/ToastContext';
import type { RankingEntry } from '@/features/finance';

import Lottie from 'lottie-react';
import happyDogAnimation from '@/shared/components/lottle/Happy Dog.json';
import blinkingKittyAnimation from '@/shared/components/lottle/Blinking Kitty.json';

const TABS = ['랭킹', '소비 현황', '전체 현황'] as const;

/* ─── API 응답 타입 ─── */
interface Pet { id: number; name: string; species: string; breed: string; weight: number; imageUrl?: string; }

interface MonthlySummary {
  yearMonth: string;
  monthlyTotalExpense: number;
  categoryExpenses: { id: number; name: string; amount: number }[];
  petExpenses: { id: number; name: string; amount: number }[];
  commonExpense: number;
}

interface PetDetail {
  petId: number;
  petName: string;
  totalAmount: number;
  categoryDetails: { categoryId: number; categoryName: string; amount: number }[];
}

interface MemberRank {
  userId: number;
  name: string;
  nickname: string;
  profileImageUrl: string;
  totalAmount: number;
  rank: number;
}

interface PetCompare {
  petId: number;
  petName: string;
  myTotalAmount: number;
  speciesName: string;
  speciesAverage: number;
  speciesStdDev: number;
  speciesZScore: number;
  breedName: string;
  breedAverage: number;
  breedStdDev: number;
  breedZScore: number;
}

export default function DashboardPage() {
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [selectedPetFilter, setSelectedPetFilter] = useState<string>('ALL');

  const [pets, setPets] = useState<Pet[]>([]);
  const [monthlySummary, setMonthlySummary] = useState<MonthlySummary | null>(null);
  const [petsDetail, setPetsDetail] = useState<PetDetail[]>([]);
  const [ranking, setRanking] = useState<RankingEntry[]>([]);
  const [petCompare, setPetCompare] = useState<PetCompare | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTabIdx, setActiveTabIdx] = useState(0);
  const { showToast } = useToast();

  /* ─── 펫 목록 조회 ─── */
  useEffect(() => {
    request<{ data: Pet[] }>('/api/v1/pets', 'GET')
      .then(j => { if (j.data) setPets(j.data); })
      .catch(console.error);
  }, []);

  /* ─── 월별 데이터 로딩 ─── */
  const loadData = useCallback(async (year: number, month: number) => {
    setLoading(true);
    try {
      const results = await Promise.allSettled([
        request<{ data: MonthlySummary }>(`/api/v1/dashboard/monthly/summary?year=${year}&month=${month}`, 'GET'),
        request<{ data: PetDetail[] }>(`/api/v1/dashboard/monthly/pets-detail?year=${year}&month=${month}`, 'GET'),
        request<{ data: MemberRank[] }>('/api/v1/dashboard/members/rank', 'GET'),
      ]);

      // 월별 요약
      if (results[0].status === 'fulfilled' && results[0].value.data) {
        setMonthlySummary(results[0].value.data);
      }
      // 펫별 상세
      if (results[1].status === 'fulfilled' && results[1].value.data) {
        setPetsDetail(results[1].value.data);
      }
      // 랭킹 (MemberRank → RankingEntry 변환)
      if (results[2].status === 'fulfilled' && results[2].value.data) {
        const rankData: RankingEntry[] = results[2].value.data.map((m: MemberRank) => ({
          rank: m.rank,
          name: m.nickname || m.name,
          imageUrl: m.profileImageUrl || '',
          totalAmount: m.totalAmount,
          spending: m.totalAmount,
        }));
        setRanking(rankData);
      }
    } catch (err) {
      console.error('대시보드 데이터 로딩 실패:', err);
      showToast('대시보드 데이터를 불러오지 못했어요');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(selectedYear, selectedMonth);
  }, [selectedYear, selectedMonth, loadData]);

  /* ─── 펫 비교 데이터 로딩 ─── */
  useEffect(() => {
    if (selectedPetFilter === 'ALL' || !pets.length) {
      setPetCompare(null);
      return;
    }
    const pet = pets.find(p => p.name === selectedPetFilter);
    if (!pet) return;

    request<{ data: PetCompare }>(
      `/api/v1/dashboard/monthly/compare/pets/${pet.id}?year=${selectedYear}&month=${selectedMonth}`, 'GET'
    )
      .then(res => { if (res.data) setPetCompare(res.data); })
      .catch(err => console.error('펫 비교 데이터 실패:', err));
  }, [selectedPetFilter, pets, selectedYear, selectedMonth]);

  const goMonth = (dir: -1 | 1) => {
    let y = selectedYear;
    let m = selectedMonth + dir;
    if (m < 1) { m = 12; y -= 1; }
    if (m > 12) { m = 1; y += 1; }
    setSelectedYear(y);
    setSelectedMonth(m);
  };

  /* ─── 필터 관련 데이터 가공 ─── */
  const filteredSummary = useMemo(() => {
    if (!monthlySummary) return null;
    if (selectedPetFilter === 'ALL') return monthlySummary;
    const petExpense = monthlySummary.petExpenses.find(pe => pe.name === selectedPetFilter);
    return {
      ...monthlySummary,
      monthlyTotalExpense: petExpense?.amount ?? 0,
    };
  }, [monthlySummary, selectedPetFilter]);

  const categorySpending = useMemo(() => {
    if (!monthlySummary) return { data: [], labels: [] };
    const expenses = selectedPetFilter !== 'ALL'
      ? petsDetail.find(p => p.petName === selectedPetFilter)?.categoryDetails.map(c => ({ name: c.categoryName, amount: c.amount })) ?? []
      : monthlySummary.categoryExpenses;
    return {
      data: expenses.map(e => e.amount),
      labels: expenses.map(e => e.name),
    };
  }, [monthlySummary, petsDetail, selectedPetFilter]);

  const spendingAnalysis = useMemo(() => {
    if (!petCompare) {
      return { mySpending: 0, averageSpending: 0, standardDeviation: 0, comparisonCount: 0, topPercentage: 0 };
    }
    // z-score로 상위 퍼센트 계산
    const zScore = petCompare.breedZScore;
    const topPct = Math.max(0, Math.min(100, Math.round((1 - Math.abs(zScore) * 0.3) * 100)));
    return {
      mySpending: petCompare.myTotalAmount,
      averageSpending: petCompare.breedAverage,
      standardDeviation: petCompare.breedStdDev,
      comparisonCount: 0,
      topPercentage: topPct,
    };
  }, [petCompare]);

  const monthlySummaryForCard = useMemo(() => ({
    totalSpending: filteredSummary?.monthlyTotalExpense ?? 0,
    petCount: monthlySummary?.petExpenses.length ?? 0,
    transactionCount: 0,
  }), [filteredSummary, monthlySummary]);

  const petFilterOptions = useMemo(() => {
    const options: { key: string; label: string }[] = [{ key: 'ALL', label: '전체' }];
    pets.forEach(p => options.push({ key: p.name, label: p.name }));
    return options;
  }, [pets]);

  if (loading) {
    return (
      <Box direction="column" alignItems="center" justifyContent="center"
        htmlStyle={{ minHeight: '60vh' }}
      >
        <Paragraph typography="t5" color="var(--color-pet-text-muted)" className="animate-pulse">
          로딩 중...
        </Paragraph>
      </Box>
    );
  }

  const activeTab = TABS[activeTabIdx];

  return (
    <div className="max-w-[500px] mx-auto">
      <Box direction="column" gap="medium" fullWidth>

        {/* ─── 필터 섹션 ─── */}
        <Card elevation="low" radius="large" withBorder>
          <Box padding="medium" direction="column" gap="small">
            {/* ─── 월 네비게이션과 필터 섹션 분리 (UI 개선) ─── */}
            <Box direction="row" alignItems="center" justifyContent="space-between" htmlStyle={{ marginBottom: '0.5rem' }}>
              <div style={{ flex: 1 }} />
              <Box direction="row" alignItems="center" justifyContent="center" gap="medium" htmlStyle={{ flex: 2 }}>
                <Button size="small" variant="weak" color="dark"
                  onClick={() => goMonth(-1)} aria-label="이전 달"
                  htmlStyle={{ borderRadius: '50%', width: 36, height: 36, padding: 0 }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
                </Button>
                <Paragraph 
                  typography="st5" 
                  fontWeight="bold" 
                  color="var(--color-pet-text)"
                  style={{ whiteSpace: 'nowrap' }}
                >
                  {selectedYear}년 {selectedMonth}월
                </Paragraph>
                <Button size="small" variant="weak" color="dark"
                  onClick={() => goMonth(1)} aria-label="다음 달"
                  htmlStyle={{ borderRadius: '50%', width: 36, height: 36, padding: 0 }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6" /></svg>
                </Button>
              </Box>
              <div style={{ flex: 1 }} />
            </Box>

            {/* 반려동물 필터 칩 (Instagram Story Style) */}
            <div style={{ display: 'flex', gap: '1.25rem', overflowX: 'auto', padding: '0.25rem 0.25rem 0.75rem', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch', justifyContent: 'center' }}>
              {/* '전체' 옵션 렌더링 */}
              <div 
                onClick={() => setSelectedPetFilter('ALL')}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', flexShrink: 0, opacity: selectedPetFilter === 'ALL' ? 1 : 0.7, transition: 'opacity 0.2s' }}
              >
                <div style={{ 
                  width: '60px', height: '60px', borderRadius: '50%', padding: '3px',
                  background: selectedPetFilter === 'ALL' ? 'linear-gradient(45deg, #a8a29e, #d6d3d1)' : 'transparent',
                  transition: 'all 0.2s ease',
                }}>
                  <div style={{ 
                    width: '100%', height: '100%', borderRadius: '50%', backgroundColor: '#fcfcfc',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: selectedPetFilter === 'ALL' ? '2px solid white' : '1.5px solid #e5e7eb'
                  }}>
                    <span style={{ fontSize: '14px', fontWeight: 800, color: '#78716c', letterSpacing: '-0.5px' }}>ALL</span>
                  </div>
                </div>
                <span style={{ fontSize: '0.8rem', fontWeight: selectedPetFilter === 'ALL' ? 700 : 500, color: selectedPetFilter === 'ALL' ? 'var(--color-pet-text)' : 'var(--color-pet-text-muted)' }}>
                  전체
                </span>
              </div>

              {/* 개별 펫 프로필 렌더링 */}
              {pets.map((p) => {
                const isSelected = selectedPetFilter === p.name;
                return (
                  <div 
                    key={p.id} 
                    onClick={() => setSelectedPetFilter(p.name)}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', flexShrink: 0, opacity: isSelected ? 1 : 0.7, transition: 'opacity 0.2s' }}
                  >
                    <div style={{ 
                      width: '60px', height: '60px', borderRadius: '50%', padding: '3px',
                      background: isSelected ? 'linear-gradient(45deg, #8FBC8F, #3cb371)' : 'transparent',
                      transition: 'all 0.2s ease',
                    }}>
                      <div style={{ 
                        width: '100%', height: '100%', borderRadius: '50%', backgroundColor: p.species === 'DOG' ? 'rgba(194,149,106,0.15)' : 'rgba(106,149,194,0.15)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', border: isSelected ? '2px solid white' : '1.5px solid #e5e7eb'
                      }}>
                        {p.imageUrl ? (
                          <img src={p.imageUrl} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                          <Lottie animationData={p.species === 'DOG' ? happyDogAnimation : blinkingKittyAnimation} loop autoplay style={{ width: 44, height: 44 }} />
                        )}
                      </div>
                    </div>
                    <span style={{ fontSize: '0.8rem', fontWeight: isSelected ? 700 : 500, color: isSelected ? 'var(--color-pet-text)' : 'var(--color-pet-text-muted)' }}>
                      {p.name.length > 4 ? p.name.substring(0, 4) + '..' : p.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </Box>
        </Card>

        {/* ─── 탭 ─── */}
        <Tab onChange={setActiveTabIdx} size="large" ariaLabel="대시보드 탭">
          {TABS.map((tab, idx) => (
            <Tab.Item key={tab} selected={activeTabIdx === idx}>
              {tab}
            </Tab.Item>
          ))}
        </Tab>

        {/* ─── 탭 콘텐츠 ─── */}
        {activeTab === '랭킹' && (
          <Box direction="column" gap="medium" fullWidth>
            <SummaryCard monthlySummary={monthlySummaryForCard} month={selectedMonth} petName={selectedPetFilter !== 'ALL' ? selectedPetFilter : undefined} />
            <RankingSection ranking={ranking} />
          </Box>
        )}

        {activeTab === '소비 현황' && (
          <Box direction="column" gap="medium" fullWidth>
            <CategorySpendingSection categorySpending={categorySpending} />
          </Box>
        )}

        {activeTab === '전체 현황' && (
          <Box direction="column" gap="medium" fullWidth>
            <SpendingComparisonSection spendingAnalysis={spendingAnalysis} />
          </Box>
        )}

      </Box>
    </div>
  );
}
