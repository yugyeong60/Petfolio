import { request } from '@/api/request';
import { ApiResponse } from '@/types/api';

export const getMonthlyCompare = async (petId: number, year: number, month: number) => {
    return request<ApiResponse<unknown>>(`/api/v1/dashboard/monthly/compare/pets/${petId}?year=${year}&month=${month}`, 'GET');
};

export const getRanking = async () => {
    return request<ApiResponse<unknown>>('/api/v1/dashboard/members/rank', 'GET');
};
