package com.ssafy.petfolio.domain.user.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class GroupMemberResponse {
    private Integer userId;
    private String name;
    private String nickname;
    private String imageUrl;
    private String role;
}
