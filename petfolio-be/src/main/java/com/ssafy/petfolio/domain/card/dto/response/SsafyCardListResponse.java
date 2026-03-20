package com.ssafy.petfolio.domain.card.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import java.util.List;

@Getter
@NoArgsConstructor
public class SsafyCardListResponse {

    @JsonProperty("Header")
    private Header header;

    @JsonProperty("REC")
    private List<Rec> rec; // 리스트 형태

    @Getter
    @NoArgsConstructor
    public static class Header {
        private String responseCode;
        private String responseMessage;
    }

    @Getter
    @NoArgsConstructor
    public static class Rec {
        private String cardNo;
        private String cvc;
        private String cardUniqueNo;
        private String cardIssuerCode;
        private String cardIssuerName;
        private String cardName;
    }
}
