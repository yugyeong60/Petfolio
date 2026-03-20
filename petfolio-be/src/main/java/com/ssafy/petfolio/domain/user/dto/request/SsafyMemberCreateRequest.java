package com.ssafy.petfolio.domain.user.dto.request;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class SsafyMemberCreateRequest {
    private String apiKey;
    private String userId; // 사용자 이메일
}
