package com.ssafy.petfolio.domain.transaction.dto.response;

import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.fasterxml.jackson.databind.annotation.JsonNaming;
import java.util.List;

@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public record AiAnalyzeResponse(
        String transactionId,
        Boolean isPet,
        Integer primaryTag,
        List<Integer> candidateTags
) {}
