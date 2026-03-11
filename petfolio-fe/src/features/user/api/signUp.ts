
import { request } from '@/api/request'; // 경로 alias 설정에 따라 상대경로(../../../api/request)로 변경 가능
import { SignUpRequest, SignUpResponse } from '../types/signUp';

/**
 * 회원가입 API를 호출합니다.
 * @param data SignUpRequest (email, password, nickname)
 * @returns Promise<SignUpResponse>
 */
export const signUp = async (data: SignUpRequest): Promise<SignUpResponse> => {
  return request<SignUpResponse, SignUpRequest>(
    '/api/v1/auth/signup',
    'POST',
    { body: data }
  );
};