package com.ssafy.petfolio.domain.pet.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.ssafy.petfolio.domain.pet.entity.Gender;
import com.ssafy.petfolio.domain.pet.entity.Species;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Schema(description = "반려동물 다건 등록 요청 DTO")
@Getter
@NoArgsConstructor
public class PetRegisterRequest {

    @NotBlank(message = "반려동물 이름은 필수입니다.")
    @Schema(description = "반려동물 이름", example = "초코")
    private String name;

    @NotNull(message = "성별은 필수입니다.")
    @Schema(description = "성별", example = "MALE")
    private Gender gender;

    @NotNull(message = "종 구분은 필수입니다.")
    @Schema(description = "종 구분", example = "DOG")
    private Species species;

    @NotBlank(message = "품종명은 필수입니다.")
    @Schema(description = "품종명", example = "푸들")
    private String breed;

    @NotNull(message = "생년월일은 필수입니다.")
    @Schema(description = "생년월일", example = "2020-01-01")
    private LocalDate birthdate;

    @NotNull(message = "몸무게는 필수입니다.")
    @DecimalMin(value = "0.0", inclusive = false, message = "몸무게는 0보다 커야 합니다.")
    @Schema(description = "몸무게(kg)", example = "4.5")
    private BigDecimal weight;

    @JsonProperty("is_neutered")
    @Schema(description = "중성화 여부", example = "true")
    private boolean neutered;

    @Schema(description = "기타 메모", example = "알레르기 있음")
    private String memo;
}
