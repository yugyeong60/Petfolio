package com.ssafy.petfolio.domain.auth.dto.request;

import lombok.Getter;
import lombok.NoArgsConstructor;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "로그아웃 요청 DTO")
@Getter
@NoArgsConstructor
public class LogoutRequest {
    @Schema(description = "리프레시 토큰", example = "eyJhbGci... (생략)")
    private String refreshToken;
}
