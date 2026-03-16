import React, { useState, useEffect } from 'react';
import DynamicPolygonChart from '@/features/finance/components/DynamicPolygonChart';
import NormalDistributionChart from '@/features/finance/components/NomalDistribution';
import StatBox from '@/features/finance/components/StatBox';
import RankingPodium, { RankingEntry } from '@/features/finance/components/RankingPodium';

// 발바닥 아이콘 (사진과 동일)
const PawIcon = () => (
  <svg viewBox="0 0 40 40" className="w-10 h-10 fill-pet-paw opacity-50">
    {/* 메인 패드 */}
    <ellipse cx="20" cy="26" rx="8" ry="7" />
    {/* 발가락 패드들 */}
    <circle cx="12" cy="16" r="4" />
    <circle cx="20" cy="13" r="4" />
    <circle cx="28" cy="16" r="4" />
  </svg>
);

const ReportPage = () => {
  const [apiData, setApiData] = useState<number[]>([]);
  const [apiLabels, setApiLabels] = useState<string[]>([]);

  useEffect(() => {
    // 방사형 차트 API 통신 시뮬레이션
    const fetchMyData = async () => {
      setTimeout(() => {
        setApiData([43, 24, 11, 8, 7, 7]);
        setApiLabels(['사료', '병원/의료', '미용', '약/영양제', '용품', '간식']);
      }, 500);
    };

    fetchMyData();
  }, []);

  // 정규 분포 차트용 데이터
  const spendingData = {
    mySpending: 222250,        // 내 지출액
    averageSpending: 185000,   // 해당 그룹의 평균 지출액
    standardDeviation: 40000,  // 표준편차 (곡선의 퍼짐 정도)
    comparisonCount: 12480,    // 비교 대상 인원 수
    topPercentage: 25          // 상위 %
  };

  return (
    // 💡 전체 배경색을 연한 베이지 톤(bg-[#fcfbf9])으로 맞추고 간격(gap-12)을 주었습니다.
    <div className="flex flex-col items-center justify-center min-h-screen p-8 gap-12 bg-pet-bg">

      {/* 1. 카테고리별 지출 비율 (방사형 차트) */}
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

      {/* 2. 전체 지출 대비 내 위치 (정규 분포 차트 + 통계 박스) */}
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

      {/* 3. 랭킹 포디움 */}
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