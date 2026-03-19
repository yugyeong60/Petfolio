package com.ssafy.petfolio.domain.transaction.dto;

import jakarta.validation.constraints.NotNull;

public record UpdatePetExpenseRequest(
        @NotNull(message = "isPetExpense 값은 필수입니다.")
        Boolean isPetExpense
) {}
