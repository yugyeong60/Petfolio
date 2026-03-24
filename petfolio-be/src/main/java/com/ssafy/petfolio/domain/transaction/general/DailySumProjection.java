package com.ssafy.petfolio.domain.transaction.general;

public interface DailySumProjection {
    Integer getDay();
    Long getDailyTotal();
}
