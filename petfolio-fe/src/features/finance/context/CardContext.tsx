import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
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

  const fetchCards = useCallback(async () => {
    if (NO_FETCH_PAGES.includes(router.pathname)) {
      setLoading(false);
      return;
    }
    try {
      const res = await request<ApiResponse<CardItem[]>>('/api/v1/cards', 'GET');
      setCards(res.data || []);
    } catch (err) {
      console.error('[카드 목록 fetch 실패]', err);
      setCards([]);
    } finally {
      setLoading(false);
    }
  }, [router.pathname]);

  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  return (
    <CardContext.Provider value={{ cards, loading, refresh: fetchCards }}>
      {children}
    </CardContext.Provider>
  );
};
