import React from 'react';
import { useRouter } from 'next/router';

interface MenuItem {
  id: string;
  label: string;
  icon: string;
  danger?: boolean;
  onClick: () => void;
}

export function AccountTab() {
  const router = useRouter();

  const menuItems: MenuItem[] = [
    {
      id: 'password',
      label: '비밀번호 변경',
      icon: '🔒',
      onClick: () => { /* TODO: 비밀번호 변경 페이지로 이동 */ },
    },
    {
      id: 'logout',
      label: '로그아웃',
      icon: '↪',
      onClick: () => {
        // 토큰 삭제 후 로그인 페이지로 이동
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        router.replace('/login');
      },
    },
    {
      id: 'withdraw',
      label: '회원 탈퇴',
      icon: '🗑',
      danger: true,
      onClick: () => { /* TODO: 회원 탈퇴 확인 모달 연동 */ },
    },
  ];

  return (
    <div
      className="rounded-2xl overflow-hidden"
      style={{
        background: 'var(--color-pet-surface, #fff)',
        border: '1px solid var(--color-pet-border, #ede9e3)',
        boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
      }}
    >
      {menuItems.map((item, idx) => (
        <button
          key={item.id}
          onClick={item.onClick}
          className="w-full flex items-center gap-3 px-5 py-4 text-left border-none bg-transparent cursor-pointer font-[inherit] transition-all duration-150"
          style={{
            borderBottom:
              idx < menuItems.length - 1
                ? '1px solid var(--color-pet-border, #ede9e3)'
                : 'none',
            color: item.danger
              ? 'var(--color-pet-red, #e05c4a)'
              : 'var(--color-pet-text-dark, #1c1a16)',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background =
              item.danger ? 'rgba(224,92,74,0.05)' : 'var(--color-pet-bg, #faf9f7)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
          }}
        >
          {/* 왼쪽 아이콘 */}
          <span
            className="w-8 h-8 rounded-[10px] flex items-center justify-center text-[0.9em] flex-shrink-0"
            style={{
              background: item.danger
                ? 'rgba(224,92,74,0.10)'
                : 'var(--color-pet-bg, #faf9f7)',
              color: item.danger
                ? 'var(--color-pet-red, #e05c4a)'
                : 'var(--color-pet-text-secondary, #8c7d6e)',
            }}
          >
            {item.id === 'password' && (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
            )}
            {item.id === 'logout' && (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                <polyline points="16 17 21 12 16 7"/>
                <line x1="21" x2="9" y1="12" y2="12"/>
              </svg>
            )}
            {item.id === 'withdraw' && (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                <path d="M10 11v6"/>
                <path d="M14 11v6"/>
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
              </svg>
            )}
          </span>

          {/* 텍스트 */}
          <span
            className="flex-1 text-[0.9em] font-semibold"
            style={{
              color: item.danger
                ? 'var(--color-pet-red, #e05c4a)'
                : 'var(--color-pet-text-dark, #1c1a16)',
            }}
          >
            {item.label}
          </span>

          {/* 오른쪽 화살표 */}
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              color: item.danger
                ? 'var(--color-pet-red, #e05c4a)'
                : 'var(--color-pet-text-muted, #b0a090)',
              opacity: 0.7,
              flexShrink: 0,
            }}
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      ))}
    </div>
  );
}
