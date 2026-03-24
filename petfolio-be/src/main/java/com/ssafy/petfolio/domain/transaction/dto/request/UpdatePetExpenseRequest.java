package com.ssafy.petfolio.domain.transaction.dto.request;

import jakarta.validation.constraints.NotNull;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "반려동물 지출 예외 처리 요청 DTO")
public record UpdatePetExpenseRequest(
        @Schema(description = "반려동물 지출 여부 설정값", example = "false")
        @NotNull(message = "isPetExpense 값은 필수입니다.")
        Boolean isPetExpense
) {}
