package com.ssafy.petfolio.domain.transaction.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "거래내역 간략 응답 DTO")
public record TransactionSimpleResponse(
        @Schema(description = "거래내역 ID", example = "1")
        Long transactionId,
        @Schema(description = "결제 일시 (yyyy-MM-dd HH:mm:ss)", example = "2023-10-27 12:34:56")
        String transactionDate,
        @Schema(description = "가맹점명", example = "쿠팡")
        String merchantName,
        @Schema(description = "결제 금액", example = "50000")
        Long amount,
        @Schema(description = "결제 카테고리 ID", example = "1")
        Integer categoryId,
        @Schema(description = "결제 카테고리명", example = "쇼핑")
        String categoryName,
        @Schema(description = "펫 관련 지출 여부", example = "true")
        boolean isPetExpense,
        @Schema(description = "펫폴리오 상세 분류 완료 여부", example = "false")
        boolean isClassified,
        @Schema(description = "AI 분석 완료 여부", example = "true")
        boolean isAiClassified
) {}
