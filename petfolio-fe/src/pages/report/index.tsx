import React, { useState, useEffect } from 'react';
import { DynamicPolygonChart, NormalDistributionChart, StatBox, RankingPodium } from '@/features/finance';
import type { RankingEntry } from '@/features/finance';

const PawIcon = () => (
  <svg viewBox="0 0 40 40" className="w-10 h-10 fill-pet-paw opacity-50">

    <ellipse cx="20" cy="26" rx="8" ry="7" />

    <circle cx="12" cy="16" r="4" />
    <circle cx="20" cy="13" r="4" />
    <circle cx="28" cy="16" r="4" />
  </svg>
);

const ReportPage = () => {
  const [apiData, setApiData] = useState<number[]>([]);
  const [apiLabels, setApiLabels] = useState<string[]>([]);

  useEffect(() => {

    const fetchMyData = async () => {
      setTimeout(() => {
        setApiData([43, 24, 11, 8, 7, 7]);
        setApiLabels(['사료', '병원/의료', '미용', '약/영양제', '용품', '간식']);
      }, 500);
    };

    fetchMyData();
  }, []);

  const spendingData = {
    mySpending: 222250,
    averageSpending: 185000,
    standardDeviation: 40000,
    comparisonCount: 12480,
    topPercentage: 25
  };

  return (

    <div className="flex flex-col items-center justify-center min-h-screen p-8 gap-12 bg-pet-bg">

      <div className="w-full max-w-4xl flex flex-col items-center">
        <h2 className="text-xl font-bold text-stone-800 mb-6 font-noto-sans-kr">
          카테고리별 지출 분석
        </h2>
        <DynamicPolygonChart
          data={apiData}
          labels={apiLabels}
          centerChild={<PawIcon />}
        />
      </div>

      <div className="w-full max-w-4xl flex flex-col gap-4">
        <NormalDistributionChart analysisData={spendingData} />
        <StatBox
          items={[
            { label: '내 지출', value: `₩${spendingData.mySpending.toLocaleString()}` },
            { label: '평균', value: `₩${spendingData.averageSpending.toLocaleString()}` },
            { label: '비교 대상', value: `${spendingData.comparisonCount.toLocaleString()}명` },
          ]}
        />
      </div>

      {}
      <div className="w-full max-w-4xl">
        <RankingPodium
          entries={[
            {
              rank: 1,
              name: '김집사',
              imageUrl: 'https://placedog.net/200/200?id=1',
              totalAmount: 1040000,
              spending: 690000,
            },
            {
              rank: 2,
              name: '이집사',
              imageUrl: 'https://placedog.net/200/200?id=2',
              totalAmount: 427000,
              spending: 247000,
            },
            {
              rank: 3,
              name: '박집사',
              imageUrl: 'https://placedog.net/200/200?id=3',
              totalAmount: 203000,
              spending: 123000,
            },
          ]}
        />
      </div>

    </div>
  );
};

export default ReportPage;