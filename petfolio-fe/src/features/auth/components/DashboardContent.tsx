import React from 'react';
import { useRouter } from 'next/router';

const menuItems = [
  { icon: '📒', label: '가계부', desc: '수입/지출을 한눈에', path: '/ledger', gradient: 'linear-gradient(135deg, #FFD60A, #FF9500)', badge: '이번 달' },
  { icon: '📊', label: '리포트', desc: '월별 소비 분석', path: '/report', gradient: 'linear-gradient(135deg, #5AC8FA, #007AFF)', badge: '분석' },
  { icon: '🏥', label: '건강관리', desc: '우리 아이 건강 기록', path: '/health', gradient: 'linear-gradient(135deg, #FF6B6B, #FF3B30)', badge: '기록' },
  { icon: '🛒', label: '소모품', desc: '사료·간식·용품 관리', path: '/supplies', gradient: 'linear-gradient(135deg, #4CD964, #34C759)', badge: '관리' },
  { icon: '💰', label: '적금', desc: '반려 저축 목표', path: '/savings', gradient: 'linear-gradient(135deg, #BF5AF2, #AF52DE)', badge: '저축' },
];

/** 히어로 영역 — 대시보드 상단 */
export const DashboardHero: React.FC = () => (
  <div style={{ textAlign: 'center', color: '#fff', animation: 'fadeIn 0.5s ease-out' }}>
    <div style={{
      width: '48px', height: '48px', borderRadius: '14px', margin: '0 auto 12px',
      background: 'linear-gradient(135deg, #4CD964 0%, #34C759 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      boxShadow: '0 4px 16px rgba(76,217,100,0.3)',
    }}>
      <span style={{ fontSize: '1.4em' }}>🐾</span>
    </div>
    <h1 style={{ fontSize: '1.3em', fontWeight: 700, margin: '0 0 6px', letterSpacing: '-0.02em' }}>
      Petfolio
    </h1>
    <p style={{ fontSize: '0.8em', color: 'rgba(255,255,255,0.6)', margin: 0 }}>
      우리 반려동물의 모든 것
    </p>
  </div>
);

/** 메인 컨텐츠 — 코스 카드 그리드 */
export const DashboardContent: React.FC = () => {
  const router = useRouter();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* 요약 카드 */}
      <div style={{
        background: '#ffffff', borderRadius: '20px', padding: '20px',
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        animation: 'slideUp 0.4s ease-out',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <span style={{ fontSize: '0.82em', fontWeight: 600, color: 'var(--color-pet-text-secondary)' }}>이번 달 지출</span>
          <span style={{ fontSize: '0.72em', color: 'var(--color-pet-text-dim)', cursor: 'pointer' }}>더보기 ›</span>
        </div>
        <div style={{ fontSize: '1.8em', fontWeight: 800, color: 'var(--color-pet-text-dark)', letterSpacing: '-0.03em' }}>
          0<span style={{ fontSize: '0.5em', fontWeight: 600 }}>원</span>
        </div>
        <div style={{ display: 'flex', gap: '16px', marginTop: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#FF3B30' }} />
            <span style={{ fontSize: '0.75em', color: 'var(--color-pet-text-secondary)' }}>지출 0원</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#4CD964' }} />
            <span style={{ fontSize: '0.75em', color: 'var(--color-pet-text-secondary)' }}>수입 0원</span>
          </div>
        </div>
      </div>

      {/* 코스 카드들 */}
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px',
      }}>
        {menuItems.map((item, i) => (
          <div
            key={i}
            onClick={() => router.push(item.path)}
            style={{
              background: '#ffffff', borderRadius: '18px', padding: '18px 16px',
              boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
              cursor: 'pointer', transition: 'all 0.2s',
              animation: `slideUp 0.4s ease-out ${0.1 + i * 0.08}s both`,
              display: 'flex', flexDirection: 'column', gap: '10px',
              ...(i === menuItems.length - 1 && menuItems.length % 2 !== 0 ? { gridColumn: '1 / -1' } : {}),
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.05)';
            }}
          >
            {/* 아이콘 뱃지 */}
            <div style={{
              width: '42px', height: '42px', borderRadius: '12px',
              background: item.gradient,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.2em',
              boxShadow: `0 4px 12px ${item.gradient.includes('#FF') ? 'rgba(255,59,48,0.2)' : item.gradient.includes('#4CD') ? 'rgba(76,217,100,0.2)' : item.gradient.includes('#5AC') ? 'rgba(90,200,250,0.2)' : item.gradient.includes('#BF5') ? 'rgba(191,90,242,0.2)' : 'rgba(255,214,10,0.2)'}`,
            }}>
              {item.icon}
            </div>
            <div>
              <div style={{ fontSize: '0.95em', fontWeight: 700, color: 'var(--color-pet-text-dark)' }}>{item.label}</div>
              <div style={{ fontSize: '0.72em', color: 'var(--color-pet-text-secondary)', marginTop: '2px' }}>{item.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardContent;
