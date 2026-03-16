package com.ssafy.petfolio.domain.user.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class CreateGroupResponse {
    private Integer groupId;
    private String name;
    private String inviteCode;
}