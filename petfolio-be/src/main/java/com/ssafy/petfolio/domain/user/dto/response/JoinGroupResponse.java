package com.ssafy.petfolio.domain.user.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "그룹 참여 응답 DTO")
@Getter
@Builder
@AllArgsConstructor
public class JoinGroupResponse {

    @Schema(description = "참여한 그룹 ID", example = "1")
    private Integer groupId;
    @Schema(description = "참여한 그룹 이름", example = "우리 가족")
    private String groupName;

}
