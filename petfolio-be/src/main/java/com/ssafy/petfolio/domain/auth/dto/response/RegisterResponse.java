package com.ssafy.petfolio.domain.auth.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "회원가입 응답 DTO")
@Getter
@Builder
@AllArgsConstructor
public class RegisterResponse {
    @Schema(description = "사용자 ID", example = "1")
    private Integer userId;
    @Schema(description = "사용자 이메일", example = "test@example.com")
    private String email;
}
