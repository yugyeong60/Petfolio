package com.ssafy.petfolio.domain.transaction.dto.response;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "일별 가계부 상세 내역 응답 DTO")
public record DailyLedgerDetailResponse(
        @Schema(description = "상세 내역 ID", example = "1")
        Long detailId,
        @Schema(description = "구매처", example = "다이소")
        String merchantName,     // 구매처
        @Schema(description = "카테고리 이름", example = "장난감")
        String categoryName,     // 카테고리 이름
        @Schema(description = "결제자 이름", example = "홍길동")
        String payerName,        // 구매자 이름 (Card -> User)
        @Schema(description = "결제 금액", example = "5000")
        Long amount,             // 금액
        @Schema(description = "메모 내용", example = "강아지 삑삑이 장난감")
        String memo,             // 메모
        @Schema(description = "태그된 반려견 이름 목록", example = "[\"초코\", \"몽이\"]")
        List<String> petNames,   // 태그된 펫 이름들
        @Schema(description = "태그된 펫 중 한 마리의 카테고리 스티커 URL", example = "https://example.com/sticker.png")
        String stickerImageUrl   // 태그된 펫 중 한 마리의 해당 카테고리 스티커 (없으면 null)
) {}
