package com.ssafy.petfolio.domain.pet.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.ssafy.petfolio.domain.pet.entity.Gender;
import com.ssafy.petfolio.domain.pet.entity.Species;
import lombok.Getter;
import lombok.NoArgsConstructor;
import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;
import java.time.LocalDate;

@Schema(description = "반려동물 정보 수정 요청 DTO")
@Getter
@NoArgsConstructor
public class PetUpdateRequest {

        @Schema(description = "반려동물 이름", example = "초코")
        private String name;

        @Schema(description = "성별", example = "MALE")
        private Gender gender;

        @Schema(description = "종 구분", example = "DOG")
        private Species species;

        @Schema(description = "품종명", example = "푸들")
        private String breed;

        @Schema(description = "생년월일", example = "2020-01-01")
        private LocalDate birthdate;

        @Schema(description = "몸무게(kg)", example = "4.5")
        private BigDecimal weight;

        @Schema(description = "중성화 여부", example = "true")
        @JsonProperty("is_neutered")
        private Boolean isNeutered;

        @Schema(description = "기타 메모", example = "알레르기 있음")
        private String memo;
}
