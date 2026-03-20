package com.ssafy.petfolio.domain.user.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "그룹 생성 응답 DTO")
@Getter
@Builder
@AllArgsConstructor
public class CreateGroupResponse {
    @Schema(description = "생성된 그룹 ID", example = "1")
    private Integer groupId;
    @Schema(description = "생성된 그룹 이름", example = "우리 가족")
    private String name;
    @Schema(description = "참여용 초대 코드", example = "A1B2C3D4")
    private String inviteCode;
}
