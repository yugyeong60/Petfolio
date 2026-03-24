import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/router';
import { request } from '@/api/request';
import type { Pet } from '../types';
import type { ApiResponse } from '@/types/api';
import { uploadPetImage } from '../api/uploadPetImageApi';
import type { StickerJobStatus } from '../api/useStickerJobStream';

const NO_FETCH_PAGES = ['/', '/login', '/register', '/onboarding', '/onboarding/step1', '/onboarding/step2'];

interface PetContextValue {
  pets: Pet[];
  petNames: string[];
  loading: boolean;
  refresh: () => Promise<void>;
  /** petId → stickerUrl 매핑 */
  stickerUrls: Record<number, string>;
  /** 스티커 업로드 + SSE 추적 */
  uploadSticker: (petId: number, file: File) => Promise<void>;
  /** 특정 펫의 스티커 상태 */
  stickerStatus: Record<number, StickerJobStatus>;
}

const PetContext = createContext<PetContextValue>({
  pets: [],
  petNames: [],
  loading: true,
  refresh: async () => {},
  stickerUrls: {},
  uploadSticker: async () => {},
  stickerStatus: {},
});

export const usePets = () => useContext(PetContext);

export const PetProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const router = useRouter();
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);
  const [stickerUrls, setStickerUrls] = useState<Record<number, string>>({});
  const [stickerStatus, setStickerStatus] = useState<Record<number, StickerJobStatus>>({});
  const eventSourcesRef = useRef<Record<number, EventSource>>({});

  const fetchPets = useCallback(async () => {
    if (NO_FETCH_PAGES.includes(router.pathname)) {
      setLoading(false);
      return;
    }
    try {
      const res = await request<ApiResponse<Pet[]>>('/api/v1/pets', 'GET');
      const petList = res.data || [];
      setPets(petList);
      // 기존 stickerUrl이 있으면 state에 반영
      const urls: Record<number, string> = {};
      petList.forEach(p => {
        if (p.stickerUrl) urls[p.id] = p.stickerUrl;
      });
      setStickerUrls(prev => ({ ...prev, ...urls }));
    } catch (err) {
      console.error('[펫 목록 fetch 실패]', err);
      setPets([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPets();
    return () => {
      // 언마운트 시 모든 SSE 연결 해제
      Object.values(eventSourcesRef.current).forEach(es => es.close());
    };
  }, [fetchPets]);

  // ─── 스티커 업로드 + SSE 추적 ───
  const uploadSticker = useCallback(async (petId: number, file: File) => {
    setStickerStatus(prev => ({ ...prev, [petId]: 'uploading' }));

    try {
      const res = await uploadPetImage(petId, file);
      const { url, jobId } = res.data;

      // 업로드된 원본 URL 저장
      if (url) {
        setStickerUrls(prev => ({ ...prev, [petId]: url }));
      }

      if (!jobId) {
        setStickerStatus(prev => ({ ...prev, [petId]: 'completed' }));
        return;
      }

      // SSE 연결
      setStickerStatus(prev => ({ ...prev, [petId]: 'processing' }));

      // 기존 연결 해제
      if (eventSourcesRef.current[petId]) {
        eventSourcesRef.current[petId].close();
      }

      const es = new EventSource(`/api/v1/stickers/jobs/${jobId}/stream`);
      eventSourcesRef.current[petId] = es;

      es.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          // 완료: 스티커 URL 수신
          if (data.status === 'completed' || data.resultUrl || data.url) {
            const stickerUrl = data.resultUrl || data.url || url;
            setStickerUrls(prev => ({ ...prev, [petId]: stickerUrl }));
            setStickerStatus(prev => ({ ...prev, [petId]: 'completed' }));
            es.close();
            delete eventSourcesRef.current[petId];
            return;
          }

          // 실패
          if (data.status === 'failed' || data.error) {
            setStickerStatus(prev => ({ ...prev, [petId]: 'failed' }));
            es.close();
            delete eventSourcesRef.current[petId];
            return;
          }

          // timeout 이벤트는 무시 (keep-alive)
        } catch {
          // 파싱 실패 무시
        }
      };

      es.onerror = () => {
        // 에러 시 현재 상태가 아직 processing이면 completed로 전환
        // (서버가 완료 후 연결을 끊는 경우)
        setStickerStatus(prev => {
          if (prev[petId] === 'processing') {
            return { ...prev, [petId]: 'completed' };
          }
          return prev;
        });
        es.close();
        delete eventSourcesRef.current[petId];
      };

    } catch (err) {
      console.error('[스티커 업로드 실패]', err);
      setStickerStatus(prev => ({ ...prev, [petId]: 'failed' }));
    }
  }, []);

  const petNames = pets.map(p => p.name);

  return (
    <PetContext.Provider value={{
      pets,
      petNames,
      loading,
      refresh: fetchPets,
      stickerUrls,
      uploadSticker,
      stickerStatus,
    }}>
      {children}
    </PetContext.Provider>
  );
};
