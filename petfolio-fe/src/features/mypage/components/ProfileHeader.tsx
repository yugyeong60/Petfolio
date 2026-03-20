import React from 'react';
import type { MemberProfile } from '@/features/user';

interface ProfileHeaderProps {
  profile: MemberProfile | null;
  loading: boolean;
}

export function ProfileHeader({ profile, loading }: ProfileHeaderProps) {
  return (
    <div
      className="mx-4 mt-5 p-4 rounded-2xl flex items-center gap-4"
      style={{
        background: 'var(--color-pet-surface, #fff)',
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
        border: '1px solid var(--color-pet-border, #ede9e3)',
      }}
    >
      {/* 아바타 */}
      <div
        className="w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0 text-white text-2xl"
        style={{ background: 'var(--color-pet-caramel, #c2956a)' }}
      >
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      </div>

      {/* 이름 / 이메일 / 역할 */}
      <div className="flex flex-col gap-0.5 flex-1 min-w-0">
        <span
          className="text-[1.05em] font-extrabold truncate"
          style={{ color: 'var(--color-pet-text-dark, #1c1a16)' }}
        >
          {loading ? '로딩 중...' : (profile?.nickname || profile?.name || '사용자')}
        </span>
        <span
          className="text-[0.75em] truncate"
          style={{ color: 'var(--color-pet-text-secondary, #8c7d6e)' }}
        >
          {loading ? '...' : (profile?.email || '이메일 정보 없음')}
        </span>
        <div className="flex items-center gap-2 mt-0.5 flex-wrap">
          {/* 호스트 뱃지 */}
          {!loading && profile?.role === 'HOST' && (
            <span
              className="inline-flex items-center gap-1 text-[0.72em] font-bold px-2 py-0.5 rounded-full"
              style={{
                background: 'rgba(218, 165, 32, 0.12)',
                color: '#c8960a',
              }}
            >
              <span>👑</span> 호스트
            </span>
          )}
          <span
            className="text-[0.78em]"
            style={{ color: 'var(--color-pet-text-muted, #b0a090)' }}
          >
            {loading ? '...' : (profile?.groupName || '등록된 그룹 없음')}
          </span>
        </div>
      </div>
    </div>
  );
}
