package com.ssafy.petfolio.domain.auth.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "로그인 응답 DTO")
@Getter
@Builder
@AllArgsConstructor
public class LoginResponse {
    @Schema(description = "액세스 토큰", example = "eyJhbGci... (생략)")
    private String accessToken;
    @Schema(description = "리프레시 토큰", example = "eyJhbGci... (생략)")
    private String refreshToken;
    @Schema(description = "사용자 ID", example = "1")
    private Integer userId;
    @Schema(description = "사용자 이메일", example = "test@example.com")
    private String email;
    @Schema(description = "닉네임", example = "의적")
    private String nickname;
    @Schema(description = "프로필 이미지 URL", example = "https://example.com/image.jpg")
    private String imageUrl;
}