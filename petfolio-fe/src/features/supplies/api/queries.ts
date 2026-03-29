/**
 * React Query Hooks — 소모품 (Supplies/Consumables)
 *
 * SSR initialData 지원 + 상세 캐시 + 무효화 헬퍼
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/shared/hooks/queryKeys';
import { dynamicQueryOptions, staticQueryOptions } from '@/shared/hooks/queryConfig';
import { getConsumables } from './getConsumablesApi';
import { getConsumableDetail } from './getConsumableDetailApi';
import type { ConsumableItem, ConsumableDetailData } from '../types/consumable';

/** 소모품 목록 (SSR initialData 지원) */
export function useConsumables(initialData?: ConsumableItem[] | null) {
  return useQuery({
    queryKey: queryKeys.consumables.list(),
    queryFn: async () => {
      const res = await getConsumables();
      return res.data || [];
    },
    ...dynamicQueryOptions,
    ...(initialData ? { initialData } : {}),
  });
}

/** 소모품 상세 (개별 캐시) */
export function useConsumableDetail(id: number | null) {
  return useQuery({
    queryKey: queryKeys.consumables.detail(id || 0),
    queryFn: async () => {
      if (!id) return null;
      const res = await getConsumableDetail(id);
      return res.data || null;
    },
    enabled: !!id,
    ...staticQueryOptions, // 상세 정보는 자주 변하지 않음
  });
}

/** 소모품 캐시 무효화 헬퍼 */
export function useInvalidateConsumables() {
  const queryClient = useQueryClient();
  return {
    /** 소모품 목록 무효화 */
    invalidateList: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.consumables.list() }),
    /** 특정 소모품 상세 무효화 */
    invalidateDetail: (id: number) =>
      queryClient.invalidateQueries({ queryKey: queryKeys.consumables.detail(id) }),
    /** 소모품 전체 무효화 (목록 + 상세 모두) */
    invalidateAll: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.consumables.all }),
  };
}
