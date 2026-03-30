package com.ssafy.petfolio.domain.transaction.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "펫별 지출 백분위 응답")
public record PetPercentileResponse(
        @Schema(description = "펫 ID", example = "1")
        Integer petId,
        @Schema(description = "펫 이름", example = "구름이")
        String petName,
        @Schema(description = "펫 총 지출 금액", example = "51500")
        Long myTotalAmount,

        // 종(Species) 통계 (예: 강아지 전체)
        @Schema(description = "종 이름", example = "강아지")
        String speciesName,
        @Schema(description = "종 평균 지출 금액", example = "45000")
        Long speciesAverage,
        @Schema(description = "종 지출 금액 표준편차", example = "5000")
        Long speciesStdDev,
        @Schema(description = "펫의 종 내 지출 백분위 (Z-Score)", example = "1.3")
        Double speciesZScore,

        // 품종(Breed) 통계 (예: 말티즈 전체)
        @Schema(description = "품종 이름", example = "말티즈")
        String breedName,
        @Schema(description = "품종 평균 지출 금액", example = "48000")
        Long breedAverage,
        @Schema(description = "품종 지출 금액 표준편차", example = "4000")
        Long breedStdDev,
        @Schema(description = "펫의 품종 내 지출 백분위 (Z-Score)", example = "1.5")
        Double breedZScore
) {}
