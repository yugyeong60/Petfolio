package com.ssafy.petfolio.domain.user.dto.request;

import lombok.Getter;
import lombok.NoArgsConstructor;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "그룹 생성 요청 DTO")
@Getter
@NoArgsConstructor
public class CreateGroupRequest {
    @Schema(description = "그룹 이름", example = "우리 가족 그룹")
    private String name;
}
