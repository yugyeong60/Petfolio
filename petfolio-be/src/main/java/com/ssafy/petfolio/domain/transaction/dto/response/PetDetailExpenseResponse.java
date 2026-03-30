package com.ssafy.petfolio.domain.transaction.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(description = "펫별 상세 지출 내역 (카테고리 포함)")
public record PetDetailExpenseResponse(
        @Schema(description = "펫 ID", example = "1")
        Integer petId,
        @Schema(description = "펫 이름", example = "구름이")
        String petName,
        @Schema(description = "펫 총 지출 금액", example = "51500")
        Long totalAmount,
        @Schema(description = "카테고리별 세부 지출")
        List<CategoryStat> categoryDetails
) {
    public record CategoryStat(
            @Schema(description = "카테고리 ID", example = "1")
            Integer categoryId,
            @Schema(description = "카테고리 이름", example = "사료")
            String categoryName,
            @Schema(description = "카테고리별 지출 금액", example = "33500")
            Long amount
    ) {}
}
