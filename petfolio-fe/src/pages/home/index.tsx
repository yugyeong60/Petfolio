import React, { useState } from 'react';
import { useRouter } from 'next/router';

/* ===== 토스 홈 화면 (Petfolio 버전) ===== */

const TABS = ['계좌', '건강', '소모품', '모두보기'];

const ACCOUNTS = [
  { icon: '🐕', iconBg: '#FFE4B5', name: '초코', sub: '사료·간식·병원', amount: '387,300원', badge: null },
  { icon: '🐈', iconBg: '#D4F1F9', name: '나비', sub: '사료·병원·미용', amount: '198,500원', badge: null },
  { icon: '🏦', iconBg: '#E8F5E9', name: '반려 적금', sub: '목표 500,000원', amount: '120,000원', badge: null },
  { icon: '💊', iconBg: '#FFF3E0', name: '건강 예비비', sub: '비상 의료비', amount: '50,000원', badge: null },
];

export default function HomePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState(0);

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', gap: '8px',
      maxWidth: '500px', margin: '0 auto',
      fontFamily: '"Pretendard", "Noto Sans KR", -apple-system, sans-serif',
    }}>

      {/* ── 프로모 배너 ── */}
      <div style={{
        background: '#f5f5f7', borderRadius: '16px', padding: '16px 18px',
        display: 'flex', alignItems: 'center', gap: '12px',
        position: 'relative',
      }}>
        <div style={{
          width: '36px', height: '36px', borderRadius: '10px',
          background: 'linear-gradient(135deg, #4CD964 0%, #34C759 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1em', flexShrink: 0,
        }}>
          🎁
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '0.72em', color: '#8e8e93' }}>우리 아이 건강 체크</div>
          <div style={{ fontSize: '0.88em', fontWeight: 700, color: '#1a1a2e', marginTop: '2px' }}>
            예방접종 일정 확인하기
          </div>
        </div>
        <span style={{
          position: 'absolute', top: '12px', right: '14px',
          fontSize: '0.78em', color: '#c7c7cc', cursor: 'pointer',
        }}>✕</span>
      </div>

      {/* ── Petfolio 계좌 섹션 ── */}
      <div style={{
        background: '#ffffff', borderRadius: '16px',
        overflow: 'hidden',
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
          <span style={{ fontSize: '1.05em', fontWeight: 800, color: '#1a1a2e' }}>
            Petfolio
          </span>
          <span style={{ fontSize: '1em', color: '#c7c7cc' }}>›</span>
        </div>

        {/* 계좌 리스트 */}
        {ACCOUNTS.map((acc, i) => (
          <div key={i} style={{
            padding: '14px 20px', display: 'flex', alignItems: 'center',
            gap: '12px',
          }}>
            {/* 아이콘 */}
            <div style={{
              width: '40px', height: '40px', borderRadius: '50%',
              background: acc.iconBg,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.1em', flexShrink: 0,
            }}>
              {acc.icon}
            </div>
            {/* 정보 */}
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '1.05em', fontWeight: 700, color: '#1a1a2e' }}>
                {acc.amount}
              </div>
              <div style={{ fontSize: '0.72em', color: '#8e8e93', marginTop: '2px' }}>
                {acc.sub}
              </div>
            </div>
            {/* 송금 버튼 */}
            <button style={{
              padding: '8px 14px', borderRadius: '8px',
              background: '#f5f5f7', border: 'none',
              fontSize: '0.78em', fontWeight: 600, color: '#1a1a2e',
              cursor: 'pointer', fontFamily: 'inherit',
              transition: 'background 0.15s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#ededef'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#f5f5f7'}
            >
              상세
            </button>
          </div>
        ))}

        {/* 탭 바 */}
        <div style={{
          display: 'flex', borderTop: '1px solid #f5f5f7',
          padding: '0 12px',
        }}>
          {TABS.map((tab, i) => (
            <button key={tab} onClick={() => setActiveTab(i)} style={{
              flex: 1, padding: '13px 0',
              background: 'none', border: 'none',
              fontSize: '0.82em', fontWeight: activeTab === i ? 700 : 500,
              color: activeTab === i ? '#1a1a2e' : '#8e8e93',
              cursor: 'pointer', fontFamily: 'inherit',
              borderBottom: activeTab === i ? '2px solid #1a1a2e' : '2px solid transparent',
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
          background: '#ffffff', borderRadius: '16px', padding: '18px 20px',
          display: 'flex', alignItems: 'center', gap: '14px',
          cursor: 'pointer',
          transition: 'background 0.15s',
        }}
        onMouseEnter={(e) => e.currentTarget.style.background = '#fafafa'}
        onMouseLeave={(e) => e.currentTarget.style.background = '#ffffff'}
      >
        <div style={{
          width: '40px', height: '40px', borderRadius: '12px',
          background: '#E8F0FE', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
          fontSize: '1.1em', flexShrink: 0,
        }}>
          💳
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '1.15em', fontWeight: 800, color: '#1a1a2e' }}>
            585,800원
          </div>
          <div style={{ fontSize: '0.72em', color: '#8e8e93', marginTop: '2px' }}>
            3월에 쓴 돈
          </div>
        </div>
        <button style={{
          padding: '8px 14px', borderRadius: '8px',
          background: '#f5f5f7', border: 'none',
          fontSize: '0.78em', fontWeight: 600, color: '#1a1a2e',
          cursor: 'pointer', fontFamily: 'inherit',
        }}>
          내역
        </button>
      </div>

      {/* ── 건강 체크 카드 ── */}
      <div
        onClick={() => router.push('/health')}
        style={{
          background: '#ffffff', borderRadius: '16px', padding: '18px 20px',
          display: 'flex', alignItems: 'center', gap: '14px',
          cursor: 'pointer',
          transition: 'background 0.15s',
        }}
        onMouseEnter={(e) => e.currentTarget.style.background = '#fafafa'}
        onMouseLeave={(e) => e.currentTarget.style.background = '#ffffff'}
      >
        <div style={{
          width: '40px', height: '40px', borderRadius: '50%',
          background: '#F0F8FF',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.1em', flexShrink: 0,
        }}>
          ✅
        </div>
        <div style={{ flex: 1 }}>
          <span style={{ fontSize: '0.92em', fontWeight: 700, color: '#1a1a2e' }}>
            건강 체크
          </span>
        </div>
        <span style={{
          padding: '4px 10px', borderRadius: '6px',
          background: '#FFF0F0', fontSize: '0.72em',
          fontWeight: 700, color: '#FF3B30',
        }}>
          접종 예정
        </span>
      </div>

    </div>
  );
}
