import React, { useState } from 'react';
import { useRouter } from 'next/router';

/* ===== Petfolio 홈 — Warm Brown Design ===== */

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
    <div style={{
      display: 'flex', flexDirection: 'column', gap: '12px',
      maxWidth: '500px', margin: '0 auto',
      fontFamily: '"Pretendard", "Noto Sans KR", -apple-system, sans-serif',
    }}>


      {/* ── Petfolio 계좌 섹션 ── */}
      <div style={{
        background: 'var(--color-pet-surface)', borderRadius: '16px',
        overflow: 'hidden',
        border: '1px solid var(--color-pet-border)',
        boxShadow: '0 1px 6px rgba(0,0,0,0.04)',
      }}>
        {/* 섹션 헤더 */}
        <div
          onClick={() => router.push('/ledger')}
          style={{
            padding: '18px 20px 14px', display: 'flex',
            justifyContent: 'space-between', alignItems: 'center',
            cursor: 'pointer',
          }}
        >
          <span style={{ fontSize: '1.05em', fontWeight: 800, color: 'var(--color-pet-text)' }}>
            Petfolio
          </span>
          <span style={{ fontSize: '1em', color: 'var(--color-pet-text-subtle)' }}>›</span>
        </div>

        {/* 계좌 리스트 */}
        {ACCOUNTS.map((acc, i) => (
          <div key={i} style={{
            padding: '13px 20px', display: 'flex', alignItems: 'center',
            gap: '12px',
            borderTop: i === 0 ? '1px solid var(--color-pet-border)' : 'none',
          }}>
            {/* 아이콘 */}
            <div style={{
              width: '42px', height: '42px', borderRadius: '50%',
              background: acc.iconBg,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.1em', flexShrink: 0,
              boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
            }}>
              {acc.icon}
            </div>
            {/* 정보 */}
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '1.05em', fontWeight: 700, color: 'var(--color-pet-text)' }}>
                {acc.amount}
              </div>
              <div style={{ fontSize: '0.72em', color: 'var(--color-pet-text-sub)', marginTop: '2px' }}>
                {acc.sub}
              </div>
            </div>
            {/* 상세 버튼 */}
            <button style={{
              padding: '7px 14px', borderRadius: '10px',
              background: 'var(--color-pet-badge-bg)', border: '1px solid var(--color-pet-border)',
              fontSize: '0.76em', fontWeight: 600, color: 'var(--color-pet-brown-dark)',
              cursor: 'pointer', fontFamily: 'inherit',
              transition: 'all 0.15s',
            }}>
              상세
            </button>
          </div>
        ))}

        {/* 탭 바 */}
        <div style={{
          display: 'flex', borderTop: '1px solid var(--color-pet-border)',
          padding: '0 12px', background: 'var(--color-pet-bg)',
        }}>
          {TABS.map((tab, i) => (
            <button key={tab} onClick={() => setActiveTab(i)} style={{
              flex: 1, padding: '12px 0',
              background: 'none', border: 'none',
              fontSize: '0.8em', fontWeight: activeTab === i ? 700 : 500,
              color: activeTab === i ? 'var(--color-pet-brown-dark)' : 'var(--color-pet-text-muted)',
              cursor: 'pointer', fontFamily: 'inherit',
              borderBottom: activeTab === i ? '2px solid var(--color-pet-brown-dark)' : '2px solid transparent',
              transition: 'all 0.2s',
            }}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* ── 이번 달 소비 카드 ── */}
      <div
        onClick={() => router.push('/ledger')}
        style={{
          background: 'var(--color-pet-surface)', borderRadius: '16px', padding: '18px 20px',
          display: 'flex', alignItems: 'center', gap: '14px',
          cursor: 'pointer',
          transition: 'all 0.15s',
          border: '1px solid var(--color-pet-border)',
          boxShadow: '0 1px 6px rgba(0,0,0,0.04)',
        }}
      >
        <div style={{
          width: '42px', height: '42px', borderRadius: '12px',
          background: 'var(--color-pet-grad-start)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.1em', flexShrink: 0,
        }}>
          💳
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '1.15em', fontWeight: 800, color: 'var(--color-pet-text)' }}>
            585,800원
          </div>
          <div style={{ fontSize: '0.72em', color: 'var(--color-pet-text-sub)', marginTop: '2px' }}>
            3월에 쓴 돈
          </div>
        </div>
        <button style={{
          padding: '7px 14px', borderRadius: '10px',
          background: 'var(--color-pet-badge-bg)', border: '1px solid var(--color-pet-border)',
          fontSize: '0.76em', fontWeight: 600, color: 'var(--color-pet-brown-dark)',
          cursor: 'pointer', fontFamily: 'inherit',
        }}>
          내역
        </button>
      </div>

      {/* ── 건강 체크 카드 ── */}
      <div
        onClick={() => router.push('/health')}
        style={{
          background: 'var(--color-pet-surface)', borderRadius: '16px', padding: '18px 20px',
          display: 'flex', alignItems: 'center', gap: '14px',
          cursor: 'pointer',
          transition: 'all 0.15s',
          border: '1px solid var(--color-pet-border)',
          boxShadow: '0 1px 6px rgba(0,0,0,0.04)',
        }}
      >
        <div style={{
          width: '42px', height: '42px', borderRadius: '50%',
          background: 'var(--color-pet-green-light)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.1em', flexShrink: 0,
        }}>
          ✅
        </div>
        <div style={{ flex: 1 }}>
          <span style={{ fontSize: '0.92em', fontWeight: 700, color: 'var(--color-pet-text)' }}>
            건강 체크
          </span>
        </div>
        <span style={{
          padding: '5px 12px', borderRadius: '8px',
          background: 'var(--color-pet-red-light)', fontSize: '0.72em',
          fontWeight: 700, color: 'var(--color-pet-red)',
        }}>
          접종 예정
        </span>
      </div>

    </div>
  );
}
