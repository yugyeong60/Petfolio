package com.ssafy.petfolio.domain.user.dto.response;

import com.ssafy.petfolio.global.common.dto.SsafyHeader;

public record SsafyCardCreateResponse(SsafyHeader Header, Rec REC) {
    public record Rec(String cardNo, String cvc, String cardUniqueNo, String cardIssuerName) {}
}
