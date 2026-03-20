package com.ssafy.petfolio.domain.transaction.dto.response;

import java.util.List;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "벌크 분류 응답 DTO")
public record TransactionClassifyResponse(
        @Schema(description = "거래 내역 ID", example = "100")
        Long transactionId,
        @Schema(description = "분류된 상세 내역 목록")
        List<ClassificationDetailResponse> classifications
) {
    @Schema(description = "분류 상세 응답")
    public record ClassificationDetailResponse(
            @Schema(description = "카테고리 ID", example = "1")
            Integer categoryId,
            @Schema(description = "카테고리명", example = "식류")
            String categoryName,
            @Schema(description = "금액", example = "5000")
            Long amount,
            @Schema(description = "메모", example = "간식")
            String memo,
            @Schema(description = "반려동물 할당 목록")
            List<PetAllocationResponse> petAllocations
    ) {}

    @Schema(description = "반려동물 할당 응답")
    public record PetAllocationResponse(
            @Schema(description = "반려동물 ID", example = "1")
            Integer petId,
            @Schema(description = "반려동물 이름", example = "초코")
            String petName,
            @Schema(description = "할당 금액", example = "5000")
            Long allocatedAmount
    ) {}
}
