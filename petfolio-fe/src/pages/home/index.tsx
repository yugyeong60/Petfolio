import React, { useState } from 'react';
import { useRouter } from 'next/router';

// ==========================================


// Petfolio 홈 — Warm Brown Design


// ==========================================

const TABS = ['계좌', '건강', '소모품', '모두보기'];

const ACCOUNTS = [
  { icon: '🐕', iconBg: 'var(--color-pet-grad-end)', name: '초코', sub: '사료·간식·병원', amount: '387,300원' },
  { icon: '🐈', iconBg: 'var(--color-pet-badge-bg)', name: '나비', sub: '사료·병원·미용', amount: '198,500원' },
  { icon: '🏦', iconBg: 'var(--color-pet-green-light)', name: '반려 적금', sub: '목표 500,000원', amount: '120,000원' },
  { icon: '💊', iconBg: 'var(--color-pet-data)', name: '건강 예비비', sub: '비상 의료비', amount: '50,000원' },
];

export default function HomePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div className="flex flex-col gap-3 max-w-[500px] mx-auto font-[Pretendard,'Noto_Sans_KR',-apple-system,sans-serif]">

      {/* ── Petfolio 계좌 섹션 ── */}
      <div className="bg-[var(--color-pet-surface)] rounded-2xl overflow-hidden border border-[var(--color-pet-border)] shadow-[0_1px_6px_rgba(0,0,0,0.04)]">
        {/* 섹션 헤더 */}
        <div
          onClick={() => router.push('/ledger')}
          className="px-5 pt-[18px] pb-[14px] flex justify-between items-center cursor-pointer"
        >
          <span className="text-[1.05em] font-extrabold text-[var(--color-pet-text)]">
            Petfolio
          </span>
          <span className="text-[1em] text-[var(--color-pet-text-subtle)]">›</span>
        </div>

        {/* 계좌 리스트 */}
        {ACCOUNTS.map((acc, i) => (
          <div
            key={i}
            className="px-5 py-[13px] flex items-center gap-3"
            style={i === 0 ? { borderTop: '1px solid var(--color-pet-border)' } : undefined}
          >
            {/* 아이콘 */}
            <div
              className="w-[42px] h-[42px] rounded-full flex items-center justify-center text-[1.1em] shrink-0 shadow-[0_1px_4px_rgba(0,0,0,0.05)]"
              style={{ background: acc.iconBg }}
            >
              {acc.icon}
            </div>
            {/* 정보 */}
            <div className="flex-1">
              <div className="text-[1.05em] font-bold text-[var(--color-pet-text)]">
                {acc.amount}
              </div>
              <div className="text-[0.72em] text-[var(--color-pet-text-sub)] mt-0.5">
                {acc.sub}
              </div>
            </div>
            {/* 상세 버튼 */}
            <button className="px-3.5 py-[7px] rounded-[10px] bg-[var(--color-pet-badge-bg)] border border-[var(--color-pet-border)] text-[0.76em] font-semibold text-[var(--color-pet-brown-dark)] cursor-pointer font-[inherit] transition-all duration-150">
              상세
            </button>
          </div>
        ))}

        {/* 탭 바 */}
        <div className="flex border-t border-[var(--color-pet-border)] px-3 bg-[var(--color-pet-bg)]">
          {TABS.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              className="flex-1 py-3 bg-transparent border-none text-[0.8em] cursor-pointer font-[inherit] transition-all duration-200"
              style={{
                fontWeight: activeTab === i ? 700 : 500,
                color: activeTab === i ? 'var(--color-pet-brown-dark)' : 'var(--color-pet-text-muted)',
                borderBottom: activeTab === i ? '2px solid var(--color-pet-brown-dark)' : '2px solid transparent',
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* ── 이번 달 소비 카드 ── */}
      <div
        onClick={() => router.push('/ledger')}
        className="bg-[var(--color-pet-surface)] rounded-2xl px-5 py-[18px] flex items-center gap-3.5 cursor-pointer transition-all duration-150 border border-[var(--color-pet-border)] shadow-[0_1px_6px_rgba(0,0,0,0.04)]"
      >
        <div className="w-[42px] h-[42px] rounded-xl bg-[var(--color-pet-grad-start)] flex items-center justify-center text-[1.1em] shrink-0">
          💳
        </div>
        <div className="flex-1">
          <div className="text-[1.15em] font-extrabold text-[var(--color-pet-text)]">
            585,800원
          </div>
          <div className="text-[0.72em] text-[var(--color-pet-text-sub)] mt-0.5">
            3월에 쓴 돈
          </div>
        </div>
        <button className="px-3.5 py-[7px] rounded-[10px] bg-[var(--color-pet-badge-bg)] border border-[var(--color-pet-border)] text-[0.76em] font-semibold text-[var(--color-pet-brown-dark)] cursor-pointer font-[inherit]">
          내역
        </button>
      </div>

      {/* ── 건강 체크 카드 ── */}
      <div
        onClick={() => router.push('/health')}
        className="bg-[var(--color-pet-surface)] rounded-2xl px-5 py-[18px] flex items-center gap-3.5 cursor-pointer transition-all duration-150 border border-[var(--color-pet-border)] shadow-[0_1px_6px_rgba(0,0,0,0.04)]"
      >
        <div className="w-[42px] h-[42px] rounded-full bg-[var(--color-pet-green-light)] flex items-center justify-center text-[1.1em] shrink-0">
          ✅
        </div>
        <div className="flex-1">
          <span className="text-[0.92em] font-bold text-[var(--color-pet-text)]">
            건강 체크
          </span>
        </div>
        <span className="px-3 py-[5px] rounded-lg bg-[var(--color-pet-red-light)] text-[0.72em] font-bold text-[var(--color-pet-red)]">
          접종 예정
        </span>
      </div>

    </div>
  );
}
