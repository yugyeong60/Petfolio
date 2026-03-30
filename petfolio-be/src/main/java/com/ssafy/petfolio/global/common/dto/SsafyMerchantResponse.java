package com.ssafy.petfolio.global.common.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@NoArgsConstructor
public class SsafyMerchantResponse {

    @JsonProperty("Header")
    private HeaderDto header;

    @JsonProperty("REC")
    private List<RecDto> rec;

    @Getter
    @NoArgsConstructor
    public static class HeaderDto {
        private String responseCode;
        private String responseMessage;
        private String apiName;
        private String transmissionDate;
        private String transmissionTime;
        private String institutionCode;
        private String apiKey;
        private String apiServiceCode;
        private String institutionTransactionUniqueNo;
    }

    @Getter
    @NoArgsConstructor
    public static class RecDto {
        private String categoryId;
        private String categoryName;
        private String merchantId;
        private String merchantName;
    }
}
