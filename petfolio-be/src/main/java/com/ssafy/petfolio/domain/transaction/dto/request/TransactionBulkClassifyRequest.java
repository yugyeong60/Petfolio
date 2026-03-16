package com.ssafy.petfolio.domain.transaction.dto.request;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public record TransactionBulkClassifyRequest(
        @NotEmpty(message = "최소 한 개 이상의 분류 내역이 있어야 합니다.")
        @Valid
        List<ClassificationDetail> classifications
) {
    public record ClassificationDetail(
            @NotNull(message = "카테고리 ID는 필수입니다.")
            Integer categoryId,

            @NotNull(message = "분류할 금액은 필수입니다.")
            @Min(value = 1, message = "분류 금액은 최소 1원 이상이어야 합니다.")
            Long amount,

            String memo,

            // 펫 태깅 안 하는 '미분류'도 있을 수 있음
            List<PetAllocation> petAllocations
    ) {
        public void validatePetMath() {
            if (petAllocations == null || petAllocations.isEmpty()) return;

            long totalPetAllocated = petAllocations.stream()
                    .mapToLong(PetAllocation::allocatedAmount)
                    .sum();

            if (totalPetAllocated != this.amount) {
                throw new BusinessException(GlobalErrorCode.INVALID_TRANSACTION_SUM);
            }
        }
    }

    public record PetAllocation(
            @NotNull(message = "펫 ID는 필수입니다.")
            Integer petId,

            @NotNull(message = "할당 금액은 필수입니다.")
            @Min(value = 0, message = "할당 금액은 0원 이상이어야 합니다.")
            Long allocatedAmount
    ) {}

    @JsonIgnore
    public long getTotalClassifiedAmount() {
        return classifications.stream()
                .mapToLong(ClassificationDetail::amount)
                .sum();
    }
}