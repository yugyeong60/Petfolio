package com.ssafy.petfolio.domain.user.dto.response;

import com.ssafy.petfolio.domain.user.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class MyInfoResponse {
    private Integer userId;
    private String email;
    private String nickname;
    private Role role;
    private Integer groupId;
    private String imageUrl;
}