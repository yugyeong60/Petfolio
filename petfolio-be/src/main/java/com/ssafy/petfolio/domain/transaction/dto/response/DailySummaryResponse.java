package com.ssafy.petfolio.domain.transaction.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "일별 지출 금액 요약 응답 DTO")
public record DailySummaryResponse(
        @Schema(description = "지출 일자 (yyyy-MM-dd)", example = "2026-03-18")
        String date,      // ex) "2026-03-18"
        @Schema(description = "해당 일자의 총 지출 금액", example = "50000")
        Long dailyTotal   // 그날 쓴 총액
) {}
