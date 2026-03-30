package com.ssafy.petfolio.domain.auth.dto.request;

import com.ssafy.petfolio.domain.transaction.dto.request.TransactionBulkClassifyRequest;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

public record ManualLedgerCreateRequest(
        @Schema(description = "결제 일시", example = "2024-06-01T14:30:00")
        @NotNull(message = "결제 일시는 필수입니다.")
        LocalDateTime transactionDate,

        @Schema(description = "결제처 이름", example = "스타벅스")
        @NotBlank(message = "결제처 이름은 필수입니다.")
        String merchantName,

        @Schema(description = "결제 금액", example = "4500")
        @NotNull(message = "금액은 필수입니다.")
        @Min(value = 0, message = "금액은 0원 이상이어야 합니다.")
        Long amount,

        @Schema(description = "카테고리 ID", example = "1")
        @NotNull(message = "카테고리 ID는 필수입니다.")
        Integer categoryId,

        @Schema(description = "메모 내용", example = "아이스 아메리카노 한 잔")
        String memo,

        @Schema(description = "태그된 반려동물과 분류 금액 목록")
        List<TransactionBulkClassifyRequest.PetAllocation> petAllocations
) {
    public ManualLedgerCreateRequest {
        if (petAllocations == null) {
            petAllocations = Collections.emptyList();
        }
    }
}
