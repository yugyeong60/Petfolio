package com.ssafy.petfolio.domain.transaction.dto.request;

import com.fasterxml.jackson.databind.PropertyNamingStrategies;
import com.fasterxml.jackson.databind.annotation.JsonNaming;
import java.util.List;

@JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
public record AiFeedbackRequest(
        String transactionId,
        String userUuid,
        String merchantName,
        Long amount,
        String transactionDate,
        Boolean predictedIsPet,
        Boolean actualIsPet,
        List<FinalTag> finalTags
) {
    @JsonNaming(PropertyNamingStrategies.SnakeCaseStrategy.class)
    public record FinalTag(Integer tag, Long amount) {}
}