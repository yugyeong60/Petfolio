package com.ssafy.petfolio.domain.auth.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 로그인 서비스 결과: Access Token Body + Refresh Token (Cookie 세팅용)
 * Refresh Token은 컨트롤러에서 HttpOnly Cookie로 세팅됩니다.
 */
@Getter
@AllArgsConstructor
public class LoginResult {
    private final LoginResponse body;
    private final String refreshToken;
}
