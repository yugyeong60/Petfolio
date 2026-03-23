import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { request } from '@/api/request';
import type { Pet } from '../types';
import type { ApiResponse } from '@/types/api';

interface PetContextValue {
  pets: Pet[];
  petNames: string[];
  loading: boolean;
  refresh: () => Promise<void>;
}

const PetContext = createContext<PetContextValue>({
  pets: [],
  petNames: [],
  loading: true,
  refresh: async () => {},
});

export const usePets = () => useContext(PetContext);

export const PetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPets = useCallback(async () => {
    try {
      const res = await request<ApiResponse<Pet[]>>('/api/v1/pets', 'GET');
      setPets(res.data || []);
    } catch (err) {
      console.error('[펫 목록 fetch 실패]', err);
      setPets([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPets();
  }, [fetchPets]);

  const petNames = pets.map(p => p.name);

  return (
    <PetContext.Provider value={{ pets, petNames, loading, refresh: fetchPets }}>
      {children}
    </PetContext.Provider>
  );
};
