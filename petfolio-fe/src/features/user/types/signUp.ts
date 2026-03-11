
/**
 * 회원가입 API 요청 페이로드
 */
export interface SignUpRequest {
  email: string;      // 사용자 이메일 (형식 검증 필수)
  password: string;   // 비밀번호
  nickname: string;   // 사용자 닉네임
}


export interface SignUpResult {
  userId: number;     // 생성된 유저 PK
}

/**
 * 회원가입 API 전체 응답 구조
 */
export interface SignUpResponse {
  code: number;       // 응답 코드 (예: 201)
  isSuccess: boolean; // 성공 여부 (예: true)
  message: string;    // 응답 메시지
  result: SignUpResult; // 응답 데이터
}