import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { Box } from '@/shared/components/common/Box';
import { useUser } from '@/features/user/context/UserContext';
import { useCards } from '@/features/finance/context/CardContext';
import { SpeechBubble } from '@/features/savings/components/SpeechBubble';

import firstAnimation from '@/shared/components/lottle/first.json';
import catAnimation from '@/shared/components/lottle/Loader cat.json';

// Home planet images
import spaceDog from '@/shared/components/ui/home/spacedog.png';
import catPlanet from '@/shared/components/ui/home/cat_planet.png';
import catAstronaut from '@/shared/components/ui/home/cute-cat-astronaut-riding-fish-rocket-cartoon-vector-icon-illustration-animal-science-isolated-flat.png';
import dogFood from '@/shared/components/ui/home/dog_food.png';
import catReport from '@/shared/components/ui/home/cat_report.png';

// Lottie (SSR-safe)
const Lottie = dynamic(() => import('lottie-react'), { ssr: false });

// Types
interface RankMember {
  rank: number;
  nickname: string;
  totalExpense: number;
}

// PNG Icons from Menu/Navigation
import payIcon from '@/shared/components/ui/menu/dog_pay.png';
import accountbookIcon from '@/shared/components/ui/menu/dog_account_expendables.png';
import healthcareIcon from '@/shared/components/ui/menu/dog_healty.png';
import suppliesIcon from '@/shared/components/ui/menu/dog_account_supplies.png';
import reportIcon from '@/shared/components/ui/menu/dog_account_report.png';


// API & Hooks
import { getMonthlyCompare, getRanking } from '@/features/home/api/dashboardApi';
import { getConsumables } from '@/features/supplies/api/getConsumablesApi';
import { getMonthlyLedgerSummary } from '@/features/calendar/api/getMonthlyLedgerSummaryApi';
import { useLifeCycleData } from '@/features/savings/components/lifecycle/useLifeCycleData';
import { Skeleton, SkeletonCard } from '@/shared/components/skeleton/Skeleton';
import { usePets } from '@/features/pet/context/PetContext';
import type { StickerImage } from '@/features/pet/types';




/* ─── Types ─── */
interface DashboardSummary {
  monthlySummary: { transactionCount: number; totalSpending: number; petCount: number };
  spendingAnalysis: { topPercentage: number };
}

interface MonthlySummary {
  yearMonth: string;
  monthlyTotalExpense: number;
  categoryExpenses: { id: number; name: string; amount: number }[];
  petExpenses: { id: number; name: string; amount: number }[];
  commonExpense: number;
}

const PLANETS = [
  { img: spaceDog,     label: '반려동물 관리',     path: '/health',    size: 140 },
  { img: catPlanet,    label: '대시보드', path: '/dashboard', size: 120 },
  { img: catAstronaut, label: '가계부',   path: '/ledger',    size: 115 },
  { img: dogFood,      label: '소모품',   path: '/supplies',  size: 105 },
  { img: catReport,    label: '리포트',   path: '/report',    size: 100 },
];

// 흩어질 위치 (px offset from center) — 화면 안에 들어오도록 수정
const SCATTERED_POS = [
  { x: 0,    y: -120 },   // 건강 - 상단 중앙
  { x: 130,  y: -30 },    // 대시보드 - 우측
  { x: -130, y: -10 },    // 가계부 - 좌측
  { x: 100,  y: 120 },    // 소모품 - 우하단
  { x: -90,  y: 140 },    // 리포트 - 좌하단
];

export default function HomePage() {
  const router = useRouter();
  const { user } = useUser();
  const { cards: registeredCards, loading: cardsLoading } = useCards();
  const [scattered, setScattered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // 1. Data States
  const [monthlySummary, setMonthlySummary] = useState<MonthlySummary | null>(null);
  const [ranking, setRanking] = useState<RankMember[]>([]);
  const [supplies, setSupplies] = useState<Array<{ name: string; nextPurchaseDate: string }>>([]);
  const [isAiSummaryOpen, setIsAiSummaryOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [ledgerTotal, setLedgerTotal] = useState(0);
  const [ledgerTopCategory, setLedgerTopCategory] = useState<string | null>(null);

  // Health / Lifecycle Data
  const { selectedStage, currentPet, setSelectedPetIndex } = useLifeCycleData();
  const { pets, stickerImages, getOriginalImage, mainPetId } = usePets();

  // mainPetId에 따라 홈 화면의 기본 펫 설정
  useEffect(() => {
    if (pets.length > 0) {
      const idx = mainPetId ? pets.findIndex(p => p.id === mainPetId) : 0;
      setSelectedPetIndex(idx >= 0 ? idx : 0);
    }
  }, [pets, mainPetId, setSelectedPetIndex]);


  // 현재 선택된 펫의 스티커들
  const currentStickers = currentPet?.id ? stickerImages[currentPet.id] : undefined;
  
  // 카테고리별 스티커 찾기 헬퍼
  // CATEGORY_META 참조: 1:사료, 2:간식, 3:병원, 4:미용, 5:장난감, 6:용품, 7:펫시터, 8:기타
  // 홈 화면 아이콘 매핑: 거래(기타-8), 가계부/소모품(용품-6), 건강(병원-3), 리포트(펫시터-7 또는 기타-8로 매핑, 여기선 기본 아이콘 유지)
  const getStickerUrl = (categoryId: number) => {
    return currentStickers?.find((s: StickerImage) => s.categoryId === categoryId)?.imageUrl;
  };



  // 각각의 카드에 사용할 이미지 소스 (스티커가 있으면 스티커, 없으면 기본 아이콘)
  // 거래 내역 관리 (임의로 기타(8) 스티커 사용)
  const displayPayIcon = getStickerUrl(8) || payIcon;
  // 생활 가계부 (임의로 용품(6) 스티커 사용)
  const displayAccountbookIcon = getStickerUrl(6) || accountbookIcon;
  // 건강 관리 (병원(3) 스티커 사용)
  const displayHealthcareIcon = getStickerUrl(3) || healthcareIcon;
  // 재고 및 소모품 (사료(1) 스티커 사용)
  const displaySuppliesIcon = getStickerUrl(1) || suppliesIcon;
  // 리포트 (원본 누끼 스티커 또는 기본 리포트 형태 사용)
  const displayReportIcon = (currentPet && getOriginalImage(currentPet.id)) || reportIcon;



  useEffect(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    const petId = currentPet?.id;

    const loadData = async () => {
      try {
        const [rankRes, supRes, ledgerRes] = await Promise.all([
          getRanking(),
          getConsumables(),
          getMonthlyLedgerSummary(year, month),
        ]);
        if (rankRes.data) setRanking(rankRes.data as RankMember[]);
        if (supRes.data) setSupplies(supRes.data as Array<{ name: string; nextPurchaseDate: string }>);
        if (ledgerRes.data) {
          setLedgerTotal(ledgerRes.data.monthlyTotalExpense || 0);
          setLedgerTopCategory(ledgerRes.data.topCategory?.categoryName || null);
        }

        // petId가 있을 때만 월간 비교 API 호출
        if (petId) {
          const monthRes = await getMonthlyCompare(petId, year, month);
          if (monthRes.data) setMonthlySummary(monthRes.data as MonthlySummary);
        }
      } catch (e) {
        console.error('Failed to load dashboard data:', e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [currentPet]);

  // 2. Computed Values
  const totalExpense = monthlySummary?.monthlyTotalExpense ?? 0;
  const sortedRanking = [...ranking].sort((a, b) => a.rank - b.rank);
  const myRank = sortedRanking.find((r) => r.nickname === user?.nickname) || sortedRanking[0];

  const cardCount = registeredCards.length;
  const totalCardSpending = registeredCards.reduce((sum, c) => sum + (c.getMonthlyTotalCount || 0), 0);
  const totalCardTxCount = registeredCards.reduce((sum, c) => sum + (c.getMonthlyTotalAmount || 0), 0);
  
  const topCategory = monthlySummary?.categoryExpenses?.sort((a, b) => b.amount - a.amount)[0];
  const topCategoryName = topCategory ? topCategory.name : '-';

  const unfinishedHealthTasks = (selectedStage?.checklist as any[])?.filter((item: any) => !item.isChecked).length || 0;

  const nowTime = new Date().getTime();

  // 임박: 7일 이내, 초과: D-day 초과
  const imminentSupplies = supplies.filter((s) => {
    const diffDays = (new Date(s.nextPurchaseDate).getTime() - nowTime) / (1000 * 3600 * 24);
    return diffDays >= 0 && diffDays <= 7;
  });
  const overdueSupplies = supplies.filter((s) => {
    const diffDays = (new Date(s.nextPurchaseDate).getTime() - nowTime) / (1000 * 3600 * 24);
    return diffDays < 0;
  });
  const urgentSupplies = [...overdueSupplies, ...imminentSupplies];
  const urgentSuppliesText = (() => {
    const parts: string[] = [];
    if (overdueSupplies.length > 0) parts.push(`초과 ${overdueSupplies.length}건: ${overdueSupplies.map(s => s.name).join(', ')}`);
    if (imminentSupplies.length > 0) parts.push(`임박 ${imminentSupplies.length}건: ${imminentSupplies.map(s => s.name).join(', ')}`);
    return parts.length > 0 ? parts.join(' / ') : '모든 물품이 충분해요';
  })();

  // 3. Dynamic AI Messages (Cycling) — 홈 카드와 동일한 데이터 사용
  const petName = currentPet?.name || '아이';
  const messages = [
    // 1. 거래 내역 관리 카드와 매칭
    cardCount > 0
      ? `현재 카드 ${cardCount}장이 등록되어 있고,\n이번 달 ${totalCardTxCount}건의 거래로\n총 ${totalCardSpending.toLocaleString()}원을 사용하셨어요! 💳`
      : `아직 등록된 카드가 없어요!\n카드를 등록하면 거래 내역을 자동으로 관리할 수 있어요! 💳`,
    // 2. 생활 가계부 카드와 매칭
    ledgerTotal > 0
      ? `이번 달 가계부 총 지출은 ${ledgerTotal.toLocaleString()}원이에요!\n주요 지출: ${ledgerTopCategory || topCategoryName}\n지출 관리에 참고해 보세요! 🐾`
      : `이번 달은 아직 지출 기록이 없어요!\n가계부를 작성해 보세요! 🐾`,
    // 3. 뽀삐 관리 카드와 매칭
    unfinishedHealthTasks > 0 
      ? `현재 ${petName}의 건강 지도에 ${unfinishedHealthTasks}건의 체크리스트가 남아있어요!\n함께 챙겨볼까요? 🐾`
      : `${petName}의 이번 단계 건강 관리를 모두 완료하셨네요! 최고예요! 🐾`,
    // 4. 재고 및 소모품 카드와 매칭
    overdueSupplies.length > 0
      ? `구매 주기가 초과된 물품이 ${overdueSupplies.length}건 있어요!\n(${overdueSupplies.map(s => s.name).join(', ')})\n빠른 구매를 추천드려요! 🛒`
      : imminentSupplies.length > 0
        ? `구매 주기가 다가온 물품이 ${imminentSupplies.length}건 있어요!\n(${imminentSupplies.map(s => s.name).join(', ')}) 🐾`
        : `현재 모든 소모품 재고가 넉넉하네요!\n안심하셔도 좋습니다. 🐾`
  ];

  const [expandedCards, setExpandedCards] = useState<Record<number, boolean>>({});
  const [isTruncated, setIsTruncated] = useState<Record<number, boolean>>({});
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);

  const cardRef1 = React.useRef<HTMLParagraphElement>(null);
  const cardRef2 = React.useRef<HTMLParagraphElement>(null);
  const cardRef3 = React.useRef<HTMLParagraphElement>(null);
  const cardRef4 = React.useRef<HTMLParagraphElement>(null);

  React.useLayoutEffect(() => {
    const checkTruncation = () => {
      const newTruncated: Record<number, boolean> = {};
      const refs = [cardRef1, cardRef2, cardRef3, cardRef4];
      
      refs.forEach((ref, index) => {
        const id = index + 1;
        const el = ref.current;
        if (el) {
          const wasExpanded = expandedCards[id];
          if (!wasExpanded) {
            newTruncated[id] = el.scrollHeight > el.clientHeight + 2; 
          } else {
            newTruncated[id] = true; 
          }
        }
      });

      setIsTruncated(prev => {
        const isSame = Object.keys(newTruncated).every(key => prev[Number(key)] === newTruncated[Number(key)]);
        if (isSame && Object.keys(prev).length === Object.keys(newTruncated).length) return prev;
        return { ...prev, ...newTruncated };
      });
    };

    const timer = setTimeout(checkTruncation, 100);
    return () => clearTimeout(timer);
  }, [monthlySummary, supplies, selectedStage, expandedCards]);

  const toggleCard = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedCards(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCatClick = () => {
    if (!isAiSummaryOpen) {
      setIsAiSummaryOpen(true);
      setCurrentMessageIndex(0);
    } else {
      if (currentMessageIndex === messages.length - 1) {
        setIsAiSummaryOpen(false);
      } else {
        setCurrentMessageIndex((prev) => prev + 1);
      }
    }
  };



  return (
    <div className="max-w-[500px] mx-auto h-[calc(100vh-130px)] overflow-hidden flex flex-col relative">
      <style>{`
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .dashboard-card {
          animation: fadeSlideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          opacity: 0;
        }
        @keyframes popIn {
          0% { opacity: 0; transform: scale(0.9) translateY(10px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .speech-bubble-anim {
          animation: popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
          transform-origin: bottom right;
        }
      `}</style>
      
      <div className="h-2 shrink-0"></div>

      <Box paddingHorizontal="medium" direction="column" className="flex-1 overflow-y-auto pb-24 flex flex-col pt-2">
        <div className="grid grid-cols-2 gap-4 mb-4">
          {/* 1. Transaction */}
          <div 
            onClick={() => router.push('/account')}
            className="dashboard-card flex flex-col p-5 rounded-[1.25rem] cursor-pointer bg-white border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-md hover:scale-[1.02] min-h-[160px]"
            style={{ animationDelay: '0.0s' }}
          >
            <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center shrink-0 mb-3 overflow-hidden">
              <Image src={displayPayIcon} alt="transaction" width={48} height={48} className="object-contain" unoptimized />
            </div>


            <h3 className="text-[1.05rem] font-bold text-gray-800 leading-tight">거래 내역 관리</h3>
            <div className="mt-auto pt-2 relative">
              {loading ? (
                <>
                  <Skeleton width="70%" height={14} style={{ marginBottom: 4 }} />
                  <Skeleton width="50%" height={12} />
                </>
              ) : (
                <>
                  <p className="text-[0.8rem] font-medium text-indigo-600">카드 {cardCount}장 · {totalCardTxCount}건 거래</p>
                  <div className="flex items-start gap-1">
                    <p 
                      ref={cardRef1}
                      className={`text-[0.7rem] text-gray-500 mt-0.5 flex-1 transition-all ${expandedCards[1] ? '' : 'line-clamp-1'}`}
                    >
                      이번 달 총 {totalCardSpending.toLocaleString()}원 지출
                    </p>
                    {isTruncated[1] && (
                      <button onClick={(e) => toggleCard(1, e)} className="p-1 -mr-1">
                        <span className={`inline-block transition-transform text-[0.6rem] text-gray-300 ${expandedCards[1] ? 'rotate-180' : 'rotate-90'}`}>▲</span>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* 2. Ledger */}
          <div 
            onClick={() => router.push('/ledger')}
            className="dashboard-card flex flex-col p-5 rounded-[1.25rem] cursor-pointer bg-white border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-md hover:scale-[1.02] min-h-[160px]"
            style={{ animationDelay: '0.1s' }}
          >
            <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center shrink-0 mb-3 overflow-hidden">
              <Image src={displayAccountbookIcon} alt="ledger" width={48} height={48} className="object-contain" unoptimized />
            </div>


            <h3 className="text-[1.05rem] font-bold text-gray-800 leading-tight">생활 가계부</h3>
            <div className="mt-auto pt-2">
              {loading ? (
                <>
                  <Skeleton width="70%" height={14} style={{ marginBottom: 4 }} />
                  <Skeleton width="50%" height={12} />
                </>
              ) : (
                <>
                  <p className="text-[0.8rem] text-gray-500 line-clamp-1">
                    <span className="font-bold text-emerald-600">{ledgerTotal.toLocaleString()}원</span> 지출
                  </p>
                  <div className="flex items-start gap-1">
                    <p 
                      ref={cardRef2}
                      className={`text-[0.7rem] text-gray-400 mt-0.5 flex-1 transition-all ${expandedCards[2] ? '' : 'line-clamp-1'}`}
                    >
                      주요 지출: {ledgerTopCategory || topCategoryName}
                    </p>
                    {isTruncated[2] && (
                      <button onClick={(e) => toggleCard(2, e)} className="p-1 -mr-1">
                        <span className={`inline-block transition-transform text-[0.6rem] text-gray-300 ${expandedCards[2] ? 'rotate-180' : 'rotate-90'}`}>▲</span>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* 3. Health */}
          <div 
            onClick={() => router.push('/health')}
            className="dashboard-card flex flex-col p-5 rounded-[1.25rem] cursor-pointer bg-white border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-md hover:scale-[1.02] min-h-[160px]"
            style={{ animationDelay: '0.2s' }}
          >
            <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center shrink-0 mb-3 overflow-hidden">
              <Image src={displayHealthcareIcon} alt="health" width={48} height={48} className="object-contain" unoptimized />
            </div>


            <h3 className="text-[1.05rem] font-bold text-gray-800 leading-tight">{petName} 관리</h3>
            <div className="mt-auto pt-2">
              {loading ? (
                <>
                  <Skeleton width="70%" height={14} style={{ marginBottom: 4 }} />
                  <Skeleton width="50%" height={12} />
                </>
              ) : (
                <>
                  <p className="text-[0.8rem] font-bold text-emerald-600">
                    {currentPet ? `${currentPet.breed} · ${currentPet.weight}kg` : '반려동물 프로필'}
                  </p>
                  <div className="flex items-start gap-1">
                    <p 
                      ref={cardRef3}
                      className={`text-[0.7rem] text-gray-500 mt-0.5 flex-1 transition-all ${expandedCards[3] ? '' : 'line-clamp-1'}`}
                    >
                      {unfinishedHealthTasks > 0 
                        ? `건강 체크리스트 ${unfinishedHealthTasks}건 남음` 
                        : `${selectedStage?.stageSummary || '모든 헬스케어 완료! 🐾'}`}
                    </p>
                    {isTruncated[3] && (
                      <button onClick={(e) => toggleCard(3, e)} className="p-1 -mr-1">
                        <span className={`inline-block transition-transform text-[0.6rem] text-gray-300 ${expandedCards[3] ? 'rotate-180' : 'rotate-90'}`}>▲</span>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>

          </div>

          {/* 4. Supplies */}
          <div 
            onClick={() => router.push('/supplies')}
            className="dashboard-card flex flex-col p-5 rounded-[1.25rem] cursor-pointer bg-white border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-md hover:scale-[1.02] min-h-[160px]"
            style={{ animationDelay: '0.3s' }}
          >
            <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center shrink-0 mb-3 overflow-hidden">
              <Image src={displaySuppliesIcon} alt="supplies" width={48} height={48} className="object-contain" unoptimized />
            </div>


            <h3 className="text-[1.05rem] font-bold text-gray-800 leading-tight">재고 및 소모품</h3>
            <div className="mt-auto pt-2">
              {loading ? (
                <>
                  <Skeleton width="70%" height={14} style={{ marginBottom: 4 }} />
                  <Skeleton width="50%" height={12} />
                </>
              ) : (
                <>
                  <p className="text-[0.8rem] font-medium">
                    {overdueSupplies.length > 0 && (
                      <span className="text-red-500">초과 {overdueSupplies.length}건</span>
                    )}
                    {overdueSupplies.length > 0 && imminentSupplies.length > 0 && (
                      <span className="text-gray-300"> · </span>
                    )}
                    {imminentSupplies.length > 0 && (
                      <span className="text-amber-500">임박 {imminentSupplies.length}건</span>
                    )}
                    {overdueSupplies.length === 0 && imminentSupplies.length === 0 && (
                      <span className="text-emerald-500">모두 충분!</span>
                    )}
                  </p>
                  <div className="flex items-start gap-1">
                    <p 
                      ref={cardRef4}
                      className={`text-[0.7rem] text-gray-400 mt-0.5 flex-1 transition-all ${expandedCards[4] ? '' : 'line-clamp-1'}`}
                    >
                      {urgentSuppliesText}
                    </p>
                    {isTruncated[4] && (
                      <button onClick={(e) => toggleCard(4, e)} className="p-1 -mr-1">
                        <span className={`inline-block transition-transform text-[0.6rem] text-gray-300 ${expandedCards[4] ? 'rotate-180' : 'rotate-90'}`}>▲</span>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div 
          onClick={() => router.push('/dashboard')}
          className="dashboard-card relative flex items-center p-5 rounded-[1.25rem] cursor-pointer bg-white border border-gray-100 shadow-sm transition-all duration-300 hover:shadow-md hover:bg-slate-50/30 shrink-0 mb-4"
          style={{ animationDelay: '0.4s' }}
        >
          <div className="w-20 h-20 rounded-full bg-indigo-50 flex items-center justify-center shrink-0 overflow-hidden">
            <Image src={displayReportIcon} alt="report" width={56} height={56} className="object-contain" unoptimized />
          </div>


          <div className="ml-5 flex-1">
            <h3 className="text-[1.1rem] font-bold text-indigo-900 leading-tight">맞춤 소비 리포트</h3>
            {loading ? (
              <>
                <Skeleton width="80%" height={14} style={{ marginTop: 6, marginBottom: 4 }} />
                <Skeleton width="60%" height={12} />
              </>
            ) : (
              <>
                <p className="text-[0.85rem] text-indigo-600/90 mt-1 font-medium">
                  현재 <span className="font-bold">{myRank?.rank || '-'}위</span> 진행 중!
                </p>
                <p className="text-[0.75rem] text-indigo-400 mt-0.5">
                  지난주 대비 지출 규모가 12% 감소했어요.
                </p>
              </>
            )}
          </div>
          <div className="w-16 h-16 shrink-0 opacity-90">
             <Lottie animationData={firstAnimation} loop autoplay />
          </div>
        </div>
      </Box>

      <div className="absolute bottom-6 right-4 z-50 flex flex-col items-end">
        {isAiSummaryOpen && (
          <div className="mb-3 speech-bubble-anim">
            <SpeechBubble backgroundColor="#4F46E5" borderColor="#4338CA" className="text-white max-w-[280px]">
              <p className="text-[0.95rem] font-bold leading-relaxed whitespace-pre-wrap">
                {messages[currentMessageIndex]}
              </p>
              <div className="flex gap-1 mt-2 justify-end opacity-60">
                {messages.map((_, i) => (
                  <div 
                    key={i} 
                    className={`h-1 rounded-full transition-all ${i === currentMessageIndex ? 'w-3 bg-white' : 'w-1 bg-white/50'}`}
                  />
                ))}
              </div>
            </SpeechBubble>
          </div>
        )}

        <button 
          onClick={handleCatClick}
          className="relative w-20 h-20 flex items-center justify-center transition-transform hover:scale-110 active:scale-90 z-10"
          aria-label="Toggle AI Summary"
        >
          <div className="w-32 h-32 absolute -top-6 -left-6 pointer-events-none">
            <Lottie animationData={catAnimation} loop autoplay />
          </div>
          
          {!isAiSummaryOpen && (
            <span className="absolute top-3 right-3 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-4 w-4 bg-indigo-500"></span>
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
