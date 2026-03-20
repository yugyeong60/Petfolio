package com.ssafy.petfolio.domain.card.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.ssafy.petfolio.global.common.dto.SsafyHeader;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class SsafyCardListRequest {
    @JsonProperty("Header")
    private SsafyHeader header;
}
