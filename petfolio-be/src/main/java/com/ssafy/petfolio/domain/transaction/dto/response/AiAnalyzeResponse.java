package com.ssafy.petfolio.domain.transaction.dto.response;

import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.fasterxml.jackson.databind.annotation.JsonNaming;
import java.util.List;

@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public record AiAnalyzeResponse(
        String transactionId,
        Boolean isPet,        // 펫 관련 지출인가?
        Integer primaryTag,   // 1순위 예측 카테고리 ID (null일 수 있음)
        List<Integer> candidateTags // 후보 카테고리들
) {}
