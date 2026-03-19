// ==========================================
// 그룹 API 타입
// ==========================================

export interface CreateGroupRequest {
    name: string;
}

export interface CreateGroupResponse {
    status: number;
    message: string;
    data: {
        groupId: number;
        name: string;
        inviteCode: string;
    };
}

export interface JoinGroupRequest {
    inviteCode: string;
}

export interface JoinGroupResponse {
    status: number;
    message: string;
    data: {
        groupId: number;
        groupName: string;
    };
}
