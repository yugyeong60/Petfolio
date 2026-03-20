package com.ssafy.petfolio.domain.user.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.ssafy.petfolio.global.common.dto.SsafyHeader;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class SsafyTransactionHistoryRequest {
    @JsonProperty("Header")
    private SsafyHeader header;

    private String cardNo;
    private String cvc;
    private String startDate; // YYYYMMDD
    private String endDate;   // YYYYMMDD
}
