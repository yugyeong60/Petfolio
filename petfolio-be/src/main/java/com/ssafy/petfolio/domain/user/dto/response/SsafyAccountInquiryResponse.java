package com.ssafy.petfolio.domain.user.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Getter
@ToString
@NoArgsConstructor
public class SsafyAccountInquiryResponse {

    @JsonProperty("Header")
    private Header header;

    @JsonProperty("REC")
    private Rec rec;

    @Getter
    @NoArgsConstructor
    @ToString
    public static class Header {
        private String responseCode;
        private String responseMessage;
    }

    @Getter
    @NoArgsConstructor
    @ToString
    public static class Rec {
        private String bankCode;
        private String bankName;
        private String userName;
        private String accountNo;
        private String accountName;
        private String accountBalance;
        private String currency;
    }

}