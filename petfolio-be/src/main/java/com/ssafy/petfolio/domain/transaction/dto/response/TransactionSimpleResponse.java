package com.ssafy.petfolio.domain.transaction.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "거래내역 간략 응답 DTO")
public record TransactionSimpleResponse(
        @Schema(description = "거래내역 ID", example = "1")
        Long transactionId,
        @Schema(description = "결제 일시 (yyyy-MM-dd HH:mm:ss)", example = "2023-10-27 12:34:56")
        String transactionDate, // 결제 일시 (yyyy-MM-dd HH:mm:ss)
        @Schema(description = "가맹점명", example = "쿠팡")
        String merchantName,    // 가맹점명 (ex. 쿠팡, 스타벅스)
        @Schema(description = "결제 금액", example = "50000")
        Long amount,            // 결제 금액
        @Schema(description = "결제 카테고리 ID", example = "1")
        Integer categoryId,       // 결제 카테고리 ID
        @Schema(description = "결제 카테고리명", example = "쇼핑")
        String categoryName,        // 결제 카테고리 (ex. 쇼핑, 외식)
        @Schema(description = "펫 관련 지출 여부", example = "true")
        boolean isPetExpense,    // 펫 관련 지출 여부
        @Schema(description = "펫폴리오 상세 분류 완료 여부", example = "false")
        boolean isClassified    // 펫폴리오 상세 분류 완료 여부
) {}
