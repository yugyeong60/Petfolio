import { request } from '@/api/request';
import { ApiResponse } from '@/types/api';

export const getDashboardSummary = async () => {
    return request<ApiResponse<unknown>>('/api/v1/dashboard/summary', 'GET');
};

export const getMonthlySummary = async (year: number, month: number) => {
    return request<ApiResponse<unknown>>(`/api/v1/dashboard/monthly/summary?year=${year}&month=${month}`, 'GET');
};

export const getRanking = async () => {
    return request<ApiResponse<unknown>>('/api/v1/dashboard/members/rank', 'GET');
};
