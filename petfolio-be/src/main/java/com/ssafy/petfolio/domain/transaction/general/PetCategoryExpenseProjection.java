package com.ssafy.petfolio.domain.transaction.general;

public interface PetCategoryExpenseProjection {
    Integer getPetId();
    String getPetName();
    Integer getCategoryId();
    String getCategoryName();
    Long getAmount();
}
