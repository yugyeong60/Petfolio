package com.ssafy.petfolio.domain.transaction.dto.response;

import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.fasterxml.jackson.databind.annotation.JsonNaming;

@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public record AiBatchAnalyzeResponse(
        String transactionId,
        Boolean isPet,
        Integer primaryTag
) {}
