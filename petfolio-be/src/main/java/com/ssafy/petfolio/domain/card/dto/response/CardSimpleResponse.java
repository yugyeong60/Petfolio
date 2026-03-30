package com.ssafy.petfolio.domain.card.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "카드 간략 응답 DTO")
public record CardSimpleResponse(
        @Schema(description = "카드 ID", example = "1")
        Integer cardId,
        @Schema(description = "카드사 이름", example = "국민은행")
        String cardCompany,
        @Schema(description = "카드 이름", example = "국민 펭수 체크카드")
        String cardName,
        @Schema(description = "마스킹된 카드 번호", example = "1234-****-****-5678")
        String maskedCardNo,
        @Schema(description = "월별 결제 금액", example = "150000")
        Long getMonthlyTotalCount,
        @Schema(description = "월별 결제 횟수", example = "5")
        Long getMonthlyTotalAmount,
        @Schema(description = "수동 등록 여부", example = "false")
        boolean isManual,
        @Schema(description = "카드 별칭", example = "내 카드")
        String cardNickname,
        @Schema(description = "카드 유효기간 (MMYY)", example = "1225")
        String cardValidityPeriod
) {}
