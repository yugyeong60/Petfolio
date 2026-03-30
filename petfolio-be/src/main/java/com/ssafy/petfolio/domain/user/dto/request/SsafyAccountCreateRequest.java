package com.ssafy.petfolio.domain.user.dto.request;

import com.ssafy.petfolio.global.common.dto.SsafyHeader;

public record SsafyAccountCreateRequest(SsafyHeader Header, String accountTypeUniqueNo) {}
