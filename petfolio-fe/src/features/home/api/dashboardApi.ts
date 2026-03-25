import { ApiResponse } from '@/types/api';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

/** 안전한 fetch 래퍼 — 404/500 등에서 throw하지 않고 빈 데이터 반환 */
async function safeFetch<T>(path: string): Promise<ApiResponse<T>> {
    try {
        const res = await fetch(`${API_BASE_URL}${path}`, {
            method: 'GET',
            credentials: 'include',
        });
        if (!res.ok) {
            // 모임 없음(404) 등은 조용히 무시
            return { status: res.status, message: '', data: null as T };
        }
        return await res.json();
    } catch {
        return { status: 0, message: 'network error', data: null as T };
    }
}

export const getMonthlyCompare = async (petId: number, year: number, month: number) => {
    return safeFetch<unknown>(`/api/v1/dashboard/monthly/compare/pets/${petId}?year=${year}&month=${month}`);
};

export const getRanking = async () => {
    return safeFetch<unknown>('/api/v1/dashboard/members/rank');
};
