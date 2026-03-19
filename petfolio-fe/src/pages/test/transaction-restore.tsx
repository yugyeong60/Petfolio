import React from 'react';
// TODO: TransactionGroupList 컴포넌트가 아직 구현되지 않았습니다.
// import TransactionGroupList from '@/pages/ledger/TransactionGroupList';
import { Button } from '@/shared/components/common/Button';

const sampleTransactions = [
  {
    id: 'tx1',
    date: '2024-12-13',
    store: '쿠팡',
    amount: 11000,
    category: '위생/소모품',
    time: '14:00',
    isPet: true,
    pets: ['루나'],
  },
  {
    id: 'tx2',
    date: '2024-12-14',
    store: '오리젠 쇼핑몰',
    amount: 22000,
    category: '사료',
    time: '14:00',
    isPet: true,
    pets: ['루나'],
  },
  {
    id: 'tx3',
    date: '2024-12-17',
    store: '펫보험',
    amount: 15000,
    category: '보험/저축',
    time: '09:00',
    isPet: true,
    pets: ['루나'],
  },
  {
    id: 'tx4',
    date: '2024-12-19',
    store: '펫샵',
    amount: 15000,
    category: '간식',
    time: '16:00',
    isPet: true,
    pets: ['루나'],
  },
  {
    id: 'tx5',
    date: '2024-12-20',
    store: '동물병원',
    amount: 80000,
    category: '의료',
    time: '10:00',
    isPet: true,
    pets: ['루나'],
  },
];

export default function RestoreTestPage() {
  return (
    <div className="bg-[#F8F4EC] h-screen box-border overflow-hidden p-10 flex justify-center items-center">
      {/* 부모 컴포넌트(LedgerPage 등)가 렌더링하는 White Card 시뮬레이션 */}
      {/* 카드의 최대 높이를 부모 대비 100%로 제한하여 스크롤이 무조건 내부에서 생기게 강제합니다. */}
      <div className="bg-white rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.05)] w-[400px] h-full max-h-[800px] py-6 flex flex-col overflow-hidden">
        
        {/* 가짜 헤더 영역 (고정) */}
        <div className="px-6 mb-4 shrink-0">
          <div className="flex justify-between items-center mb-4">
            <span className="text-lg font-bold">💳 카드별 거래 내역</span>
            <Button size="small" variant="fill" htmlStyle={{ backgroundColor: '#F6F1EC', color: '#BBAE9A', padding: '0 12px', height: '28px', fontSize: '12px' }}>
              거래 관리
            </Button>
          </div>
          <div className="flex gap-2">
            <Button size="small" color="primary" variant="fill" htmlStyle={{ borderRadius: '20px', fontSize: '14px', height: '36px' }}>
              토스 체크카드
            </Button>
            <Button size="small" color="light" variant="fill" htmlStyle={{ borderRadius: '20px', fontSize: '14px', color: '#666', border: '1px solid #ddd', height: '36px' }}>
              삼성카드
            </Button>
            <Button size="small" variant="weak" htmlStyle={{ backgroundColor: '#fff', color: '#A09C95', border: '1px dashed #D1CEC7', borderRadius: '20px', fontSize: '14px', height: '36px' }}>
              + 카드 등록
            </Button>
          </div>
        </div>

        {/* 여기서부터가 TransactionGroupList 입니다. 
            상위 flex 구조로부터 height 제약을 받아야 스크롤이 생깁니다. */}
        {/* TODO: TransactionGroupList 미구현 — 플레이스홀더 */}
        <div className="flex-1 min-h-0 overflow-auto px-6">
          <p className="text-[#999] text-center mt-10">TransactionGroupList 컴포넌트 미구현</p>
        </div>
        
      </div>
    </div>
  );
}
