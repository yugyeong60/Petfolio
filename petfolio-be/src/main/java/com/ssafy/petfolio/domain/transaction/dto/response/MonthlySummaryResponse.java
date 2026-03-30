package com.ssafy.petfolio.domain.transaction.dto.response;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "월간 요약 응답 DTO")
public record MonthlySummaryResponse(
        @Schema(description = "조회 연월 (yyyy-MM 형식)", example = "2023-11")
        String yearMonth,
        @Schema(description = "월간 총 지출 금액", example = "150000")
        Long monthlyTotalExpense,
        TopCategoryStat topCategory,
        List<DailyCumulativeStat> lastMonthTrend,
        List<DailyCumulativeStat> currentMonthTrend,
        @Schema(description = "일별 지출 요약 목록")
        List<DailySummaryResponse> days
) {
        public record TopCategoryStat(Integer categoryId, String categoryName, Long totalAmount) {}
        public record DailyCumulativeStat(int day, Long cumulativeAmount) {}
}
