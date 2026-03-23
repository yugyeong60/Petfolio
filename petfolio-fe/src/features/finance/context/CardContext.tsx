import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { request } from '@/api/request';
import type { CardItem } from '../types/card';
import type { ApiResponse } from '@/types/api';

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
  const [cards, setCards] = useState<CardItem[]>([]);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    fetchCards();
  }, [fetchCards]);

  return (
    <CardContext.Provider value={{ cards, loading, refresh: fetchCards }}>
      {children}
    </CardContext.Provider>
  );
};
