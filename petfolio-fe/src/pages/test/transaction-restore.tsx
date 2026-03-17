import React from 'react';
import TransactionGroupList from '@/pages/ledger/TransactionGroupList';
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
    <div style={{ backgroundColor: '#F8F4EC', height: '100vh', boxSizing: 'border-box', overflow: 'hidden', padding: '40px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      {/* 부모 컴포넌트(LedgerPage 등)가 렌더링하는 White Card 시뮬레이션 */}
      {/* 카드의 최대 높이를 부모 대비 100%로 제한하여 스크롤이 무조건 내부에서 생기게 강제합니다. */}
      <div style={{ backgroundColor: '#fff', borderRadius: '16px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)', width: '400px', height: '100%', maxHeight: '800px', padding: '24px 0', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        
        {/* 가짜 헤더 영역 (고정) */}
        <div style={{ padding: '0 24px', marginBottom: '16px', flexShrink: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <span style={{ fontSize: '18px', fontWeight: 'bold' }}>💳 카드별 거래 내역</span>
            <Button size="small" variant="fill" htmlStyle={{ backgroundColor: '#F6F1EC', color: '#BBAE9A', padding: '0 12px', height: '28px', fontSize: '12px' }}>
              거래 관리
            </Button>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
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
        <TransactionGroupList data={sampleTransactions} showFilter={true} htmlStyle={{ flex: 1, minHeight: 0 }} />
        
      </div>
    </div>
  );
}
