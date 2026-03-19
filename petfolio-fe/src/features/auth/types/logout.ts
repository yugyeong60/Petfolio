// ==========================================
// 로그아웃 API 타입
// ==========================================

export interface LogoutRequest {
    refreshToken: string;
}

export interface LogoutResponse {
    status: number;
    message: string;
    data: Record<string, never>;
}
