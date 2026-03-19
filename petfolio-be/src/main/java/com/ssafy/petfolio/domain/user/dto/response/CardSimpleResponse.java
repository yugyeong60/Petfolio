package com.ssafy.petfolio.domain.user.dto.response;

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
        String maskedCardNo
) {}
