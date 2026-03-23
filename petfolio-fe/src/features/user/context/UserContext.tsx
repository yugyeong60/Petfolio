import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { request } from '@/api/request';
import type { MemberProfile } from '@/features/user/types/profile';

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
  const [user, setUser] = useState<MemberProfile | null>(null);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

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
