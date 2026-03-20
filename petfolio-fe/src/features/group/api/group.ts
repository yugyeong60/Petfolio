import { request } from '@/api/request';
import { CreateGroupRequest, CreateGroupResponse, JoinGroupRequest, JoinGroupResponse } from '../types/group';

export const createGroup = async (data: CreateGroupRequest): Promise<CreateGroupResponse> => {
    return request<CreateGroupResponse, CreateGroupRequest>(
        '/api/v1/groups',
        'POST',
        { body: data }
    );
};

export const joinGroup = async (data: JoinGroupRequest): Promise<JoinGroupResponse> => {
    return request<JoinGroupResponse, JoinGroupRequest>(
        '/api/v1/groups/join',
        'POST',
        { body: data }
    );
};
