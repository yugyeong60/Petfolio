package com.ssafy.petfolio.domain.card.projection;

public interface CardSummaryProjection {
    Integer getCardId();
    String getCardIssuerName();
    String getCardName();
    String getCardNo();
    Long getMonthlyTotalAmount();
    Long getMonthlyTransactionCount();
    Boolean getIsManual();
    String getCardNickname();
    String getCardValidityPeriod();
}
