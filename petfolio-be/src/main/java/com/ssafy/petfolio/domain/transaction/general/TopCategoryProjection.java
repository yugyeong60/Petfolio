package com.ssafy.petfolio.domain.transaction.general;

public interface TopCategoryProjection {
    Integer getCategoryId();
    String getCategoryName();
    Long getTotalAmount();
}
