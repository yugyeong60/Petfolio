/** 회원 프로필 정보 */
export interface MemberProfile {
  memberId: number;
  email: string;
  name: string;
  nickname: string;
  groupName?: string;
  role?: 'HOST' | 'MEMBER';
}
