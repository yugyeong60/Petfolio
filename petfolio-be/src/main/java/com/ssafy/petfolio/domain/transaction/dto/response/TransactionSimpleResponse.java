package com.ssafy.petfolio.domain.transaction.dto.response;

public record TransactionSimpleResponse(
        Long transactionId,
        String transactionDate, // 결제 일시 (yyyy-MM-dd HH:mm:ss)
        String merchantName,    // 가맹점명 (ex. 쿠팡, 스타벅스)
        Long amount,            // 결제 금액
        Integer categoryId,       // 결제 카테고리 ID
        String categoryName,        // 결제 카테고리 (ex. 쇼핑, 외식)
        boolean isPetExpense,    // 펫 관련 지출 여부
        boolean isClassified    // 펫폴리오 상세 분류 완료 여부
) {}
