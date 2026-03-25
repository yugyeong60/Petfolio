package com.ssafy.petfolio.domain.user.dto.response;

import com.ssafy.petfolio.global.common.dto.SsafyHeader;

public record SsafyAccountCreateResponse(SsafyHeader Header, Rec REC) {
    public record Rec(String bankCode, String accountNo) {}
}
