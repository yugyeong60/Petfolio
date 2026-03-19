package com.ssafy.petfolio.domain.user.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "그룹 멤버 목록 응답 DTO")
@Getter
@Builder
@AllArgsConstructor
public class GroupMembersResponse {
    @Schema(description = "멤버 목록")
    private List<GroupMemberResponse> members;
}
