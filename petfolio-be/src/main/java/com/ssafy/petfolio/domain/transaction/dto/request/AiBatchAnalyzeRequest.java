package com.ssafy.petfolio.domain.transaction.dto.request;

import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.fasterxml.jackson.databind.annotation.JsonNaming;

import java.util.List;

@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public record AiBatchAnalyzeRequest(
        String userUuid,
        List<TransactionInfo> transactions
) {
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record TransactionInfo(
            String transactionId, // transactionUniqueNo 매핑
            String merchantName,
            Long amount,
            String transactionDate
    ) {}
}