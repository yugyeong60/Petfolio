package com.ssafy.petfolio.domain.user.dto.request;

import com.ssafy.petfolio.global.common.dto.SsafyHeader;

public record SsafyCardCreateRequest(SsafyHeader Header, String cardUniqueNo, String withdrawalAccountNo, String withdrawalDate) {}
