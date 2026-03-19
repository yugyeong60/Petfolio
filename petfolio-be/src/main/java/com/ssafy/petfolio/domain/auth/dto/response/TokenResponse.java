package com.ssafy.petfolio.domain.auth.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "토큰 재발급 응답 DTO")
@Getter
@Builder
@AllArgsConstructor
public class TokenResponse {
    @Schema(description = "액세스 토큰", example = "eyJhbGci... (생략)")
    private String accessToken;
    @Schema(description = "리프레시 토큰", example = "eyJhbGci... (생략)")
    private String refreshToken;
}