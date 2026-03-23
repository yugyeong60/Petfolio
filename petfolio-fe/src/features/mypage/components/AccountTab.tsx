import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { logout } from '@/features/auth/api/logout';
import { changePassword, changeNickname, withdrawAccount } from '@/features/user/api/userProfile';
import { useUser } from '@/features/user/context/UserContext';
import { Button } from '@/shared/components/common/Button';
import { Paragraph } from '@/shared/components/common/Paragraph';

type Modal = 'none' | 'password' | 'nickname';

export function AccountTab() {
  const router = useRouter();
  const { user, refreshUser } = useUser();
  const [modal, setModal] = useState<Modal>('none');
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [newNickname, setNewNickname] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const handleLogout = async () => {
    try {
      await logout();
    } catch {}
    router.replace('/login');
  };

  const handleChangePassword = async () => {
    if (!currentPw || !newPw) { setMsg('모든 필드를 입력해주세요.'); return; }
    setLoading(true);
    try {
      await changePassword(currentPw, newPw);
      setMsg('비밀번호가 변경되었습니다.');
      setTimeout(() => { setModal('none'); setMsg(''); setCurrentPw(''); setNewPw(''); }, 1200);
    } catch {
      setMsg('비밀번호 변경에 실패했습니다.');
    } finally { setLoading(false); }
  };

  const handleChangeNickname = async () => {
    if (!newNickname) { setMsg('닉네임을 입력해주세요.'); return; }
    setLoading(true);
    try {
      await changeNickname(newNickname);
      await refreshUser();
      setMsg('닉네임이 변경되었습니다.');
      setTimeout(() => { setModal('none'); setMsg(''); setNewNickname(''); }, 1200);
    } catch {
      setMsg('닉네임 변경에 실패했습니다.');
    } finally { setLoading(false); }
  };

  const inputCls = "w-full px-4 py-3 text-[14px] outline-none rounded-xl font-[inherit] bg-[var(--color-pet-bg,#faf9f7)] border border-[var(--color-pet-border,#ede9e3)]";

  const menuItems = [
    {
      id: 'nickname', label: '닉네임 변경',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
        </svg>
      ),
      onClick: () => { setModal('nickname'); setNewNickname(user?.nickname || ''); },
    },
    {
      id: 'password', label: '비밀번호 변경',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
        </svg>
      ),
      onClick: () => setModal('password'),
    },
    {
      id: 'logout', label: '로그아웃',
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>
        </svg>
      ),
      onClick: handleLogout,
    },
    {
      id: 'withdraw', label: '회원 탈퇴', danger: true,
      icon: (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
        </svg>
      ),
      onClick: async () => {
        if (!confirm('정말 탈퇴하시겠습니까? 이 작업은 되돌릴 수 없습니다.')) return;
        try {
          await withdrawAccount();
          localStorage.removeItem('accessToken');
          router.replace('/login');
        } catch {
          alert('회원 탈퇴에 실패했습니다.');
        }
      },
    },
  ];

  return (
    <>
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
              borderBottom: idx < menuItems.length - 1 ? '1px solid var(--color-pet-border, #ede9e3)' : 'none',
              color: item.danger ? 'var(--color-pet-red, #e05c4a)' : 'var(--color-pet-text-dark, #1c1a16)',
            }}
          >
            <span
              className="w-8 h-8 rounded-[10px] flex items-center justify-center text-[0.9em] flex-shrink-0"
              style={{
                background: item.danger ? 'rgba(224,92,74,0.10)' : 'var(--color-pet-bg, #faf9f7)',
                color: item.danger ? 'var(--color-pet-red, #e05c4a)' : 'var(--color-pet-text-secondary, #8c7d6e)',
              }}
            >
              {item.icon}
            </span>
            <span
              className="flex-1 text-[0.9em] font-semibold"
              style={{ color: item.danger ? 'var(--color-pet-red, #e05c4a)' : 'var(--color-pet-text-dark, #1c1a16)' }}
            >
              {item.label}
            </span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
              style={{ color: item.danger ? 'var(--color-pet-red, #e05c4a)' : 'var(--color-pet-text-muted, #b0a090)', opacity: 0.7, flexShrink: 0 }}>
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        ))}
      </div>

      {/* ─── 모달 ─── */}
      {modal !== 'none' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center"
          style={{ background: 'rgba(0,0,0,0.35)' }}
          onClick={() => { setModal('none'); setMsg(''); }}
        >
          <div
            className="w-[340px] rounded-2xl p-6 flex flex-col gap-3"
            style={{ background: 'var(--color-pet-surface, #fff)', boxShadow: '0 8px 32px rgba(0,0,0,0.18)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <Paragraph typography="t4" fontWeight="bold">
              <Paragraph.Text>{modal === 'password' ? '비밀번호 변경' : '닉네임 변경'}</Paragraph.Text>
            </Paragraph>

            {modal === 'password' && (
              <>
                <input type="password" placeholder="현재 비밀번호" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} className={inputCls} />
                <input type="password" placeholder="새 비밀번호" value={newPw} onChange={(e) => setNewPw(e.target.value)} className={inputCls} />
              </>
            )}

            {modal === 'nickname' && (
              <input type="text" placeholder="새 닉네임" value={newNickname} onChange={(e) => setNewNickname(e.target.value)} className={inputCls} />
            )}

            {msg && (
              <Paragraph typography="t7" color={msg.includes('변경되었') ? '#16a34a' : '#dc2626'}>
                <Paragraph.Text>{msg}</Paragraph.Text>
              </Paragraph>
            )}

            <div className="flex gap-2 mt-1">
              <Button display="block" size="large" color="dark" variant="weak" onClick={() => { setModal('none'); setMsg(''); }}>
                취소
              </Button>
              <Button display="block" size="large" color="primary" loading={loading}
                onClick={modal === 'password' ? handleChangePassword : handleChangeNickname}>
                변경
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
