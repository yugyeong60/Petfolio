import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/router';
import { request } from '@/api/request';
import type { CardItem } from '../types/card';
import type { ApiResponse } from '@/types/api';

const NO_FETCH_PAGES = ['/', '/login', '/register', '/onboarding', '/onboarding/step1', '/onboarding/step2'];

interface CardContextValue {
  cards: CardItem[];
  loading: boolean;
  refresh: () => Promise<void>;
}

const CardContext = createContext<CardContextValue>({
  cards: [],
  loading: true,
  refresh: async () => {},
});

export const useCards = () => useContext(CardContext);

export const CardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const router = useRouter();
  const [cards, setCards] = useState<CardItem[]>([]);
  const [loading, setLoading] = useState(true);
  const hasFetched = useRef(false);

  const fetchCards = useCallback(async () => {
    try {
      const res = await request<ApiResponse<CardItem[]>>('/api/v1/cards', 'GET');
      setCards(res.data || []);
    } catch (err) {
      console.error('[카드 목록 fetch 실패]', err);
      setCards([]);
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
      fetchCards();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.pathname]);

  return (
    <CardContext.Provider value={{ cards, loading, refresh: fetchCards }}>
      {children}
    </CardContext.Provider>
  );
};
