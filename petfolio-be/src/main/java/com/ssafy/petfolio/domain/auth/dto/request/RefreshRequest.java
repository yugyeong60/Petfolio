package com.ssafy.petfolio.domain.auth.dto.request;

import lombok.Getter;
import lombok.NoArgsConstructor;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "토큰 재발급 요청 DTO")
@Getter
@NoArgsConstructor
public class RefreshRequest {
    @Schema(description = "리프레시 토큰", example = "eyJhbGci... (생략)")
    private String refreshToken;
}
