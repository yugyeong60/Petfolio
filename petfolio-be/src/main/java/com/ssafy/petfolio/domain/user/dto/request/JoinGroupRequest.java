package com.ssafy.petfolio.domain.user.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "그룹 참여 요청 DTO")
@Getter
@NoArgsConstructor
public class JoinGroupRequest {

    @Schema(description = "초대 코드", example = "A1B2C3D4")
    @NotBlank(message = "초대 코드는 필수입니다.")
    private String inviteCode;

}
