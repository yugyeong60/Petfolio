package com.ssafy.petfolio.domain.transaction.dto.response;

import java.util.List;

public record TransactionClassifyResponse(
        Long transactionId,
        List<ClassificationDetailResponse> classifications
) {
    public record ClassificationDetailResponse(
            Integer categoryId,
            String categoryName,
            Long amount,
            String memo,
            List<PetAllocationResponse> petAllocations
    ) {}

    public record PetAllocationResponse(
            Integer petId,
            String petName,
            Long allocatedAmount
    ) {}
}
