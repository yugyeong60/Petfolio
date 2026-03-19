export interface LogoutRequest {
    refreshToken: string;
}

export interface LogoutResponse {
    status: number;
    message: string;
    data: Record<string, never>;
}
