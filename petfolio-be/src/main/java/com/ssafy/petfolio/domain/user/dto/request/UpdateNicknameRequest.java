package com.ssafy.petfolio.domain.user.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Schema(description = "닉네임 변경 요청 DTO")
@Getter
@NoArgsConstructor
public class UpdateNicknameRequest {
    @Schema(description = "새 닉네임", example = "멍멍이아빠")
    @NotBlank(message = "닉네임은 필수입니다.")
    private String nickname;
}
