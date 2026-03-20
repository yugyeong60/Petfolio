package com.ssafy.petfolio.domain.user.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "초대 코드 응답 DTO")
@Getter
@Builder
@AllArgsConstructor
public class InviteCodeResponse {

    @Schema(description = "초대 코드", example = "A1B2C3D4")
    private String inviteCode;

}
