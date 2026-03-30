package com.ssafy.petfolio.domain.transaction.dto.request;

import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.fasterxml.jackson.databind.annotation.JsonNaming;

@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public record AiAnalyzeRequest(
        String transactionId, // 가맹점 결제 고유번호 (카드사 승인번호 등)
        String userUuid,      // 유저 식별자
        String merchantName,  // 가맹점명
        Long amount           // 결제 금액
) {}

