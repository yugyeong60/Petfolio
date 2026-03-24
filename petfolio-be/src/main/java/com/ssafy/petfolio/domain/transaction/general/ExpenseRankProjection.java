package com.ssafy.petfolio.domain.transaction.general;

public interface ExpenseRankProjection {
    Integer getId();
    String getName();
    String getNickname();
    String getProfileImageUrl();
    Long getTotalAmount();
}
