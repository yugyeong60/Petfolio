package com.ssafy.petfolio.domain.user.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@NoArgsConstructor
public class SsafyTransactionHistoryResponse {

    @JsonProperty("Header")
    private Header header;

    @JsonProperty("REC")
    private Rec rec;

    @Getter
    @NoArgsConstructor
    public static class Header {
        private String responseCode;
        private String responseMessage;
    }

    @Getter
    @NoArgsConstructor
    public static class Rec {
        private List<TransactionDto> transactionList;
    }

    @Getter
    @NoArgsConstructor
    public static class TransactionDto {
        private String transactionUniqueNo;
        private String categoryId;
        private String categoryName;
        private String merchantId;
        private String merchantName;
        private String transactionDate;
        private String transactionTime;
        private String transactionBalance;
        private String cardStatus;
        private String billStatementsYn;
        private String billStatementsStatus;
    }
}
