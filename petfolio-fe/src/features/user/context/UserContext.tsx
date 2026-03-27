import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/router';
import { request } from '@/api/request';
import type { MemberProfile } from '@/features/user/types/profile';

const NO_FETCH_PAGES = ['/', '/login', '/register', '/onboarding', '/onboarding/step1', '/onboarding/step2'];

interface UserContextValue {
  user: MemberProfile | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<MemberProfile | null>>;
}

const UserContext = createContext<UserContextValue>({
  user: null,
  loading: true,
  refreshUser: async () => {},
  setUser: () => {},
});

export function UserProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<MemberProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const hasFetched = useRef(false);

  const refreshUser = useCallback(async () => {
    try {
      const res = await request<{ status: number; data: MemberProfile }>(
        '/api/v1/users/me',
        'GET',
      );
      setUser(res.data);
    } catch (err) {
      console.error('[UserContext] 사용자 정보 조회 실패', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // 유효 페이지 진입 시 1회만 호출 (NO_FETCH_PAGES에서는 스킵)
  useEffect(() => {
    if (NO_FETCH_PAGES.includes(router.pathname)) {
      setLoading(false);
      return;
    }
    if (!hasFetched.current) {
      hasFetched.current = true;
      refreshUser();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.pathname]);

  // ─── 그룹 미가입 시 온보딩으로 리다이렉트 ───
  useEffect(() => {
    if (loading || !user) return;
    if (NO_FETCH_PAGES.includes(router.pathname)) return;
    if (!user.groupId) {
      router.replace('/onboarding');
    }
  }, [user, loading, router.pathname]);

  return (
    <UserContext.Provider value={{ user, loading, refreshUser, setUser }}>
      {children}
    </UserContext.Provider>
  );
}

/** 전역 사용자 정보 훅 */
export function useUser() {
  return useContext(UserContext);
}
