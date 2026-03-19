package com.ssafy.petfolio.domain.auth.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Schema(description = "이메일 인증 코드 검증 요청 DTO")
@Getter
@NoArgsConstructor
public class EmailVerifyRequest {
    @Schema(description = "인증할 이메일", example = "user@example.com")
    @NotBlank(message = "이메일은 필수입니다.")
    private String email;

    @Schema(description = "인증 코드 (6자리)", example = "123456")
    @NotBlank(message = "인증 코드는 필수입니다.")
    private String code;
}
