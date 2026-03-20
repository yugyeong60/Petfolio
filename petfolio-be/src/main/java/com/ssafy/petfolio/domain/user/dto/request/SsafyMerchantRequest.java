package com.ssafy.petfolio.domain.user.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.ssafy.petfolio.global.common.dto.SsafyHeader;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class SsafyMerchantRequest {
    @JsonProperty("Header")
    private SsafyHeader header;

    private String categoryId;
    private String merchantName;
}
