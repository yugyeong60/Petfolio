package com.ssafy.petfolio.domain.user.dto.response;

import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class SsafyMemberCreateResponse {
    private String userId;
    private String userName;
    private String institutionCode;
    private String userKey;
    private String created;
}
