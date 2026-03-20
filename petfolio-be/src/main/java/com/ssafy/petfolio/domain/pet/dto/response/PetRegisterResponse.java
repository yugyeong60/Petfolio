package com.ssafy.petfolio.domain.pet.dto.response;

import com.ssafy.petfolio.domain.pet.entity.Gender;
import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.pet.entity.Species;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "반려동물 등록 응답 DTO")
@Getter
@Builder
public class PetRegisterResponse {

    @Schema(description = "반려동물 ID", example = "1")
    Integer id;
    @Schema(description = "반려동물 이름", example = "초코")
    String name;
    @Schema(description = "종 구분", example = "DOG")
    Species species;
    @Schema(description = "품종명", example = "푸들")
    String breed;
    @Schema(description = "성별", example = "MALE")
    Gender gender;
    @Schema(description = "몸무게(kg)", example = "4.5")
    BigDecimal weight;

    public static PetRegisterResponse from(Pet pet) {
        return PetRegisterResponse.builder()
                .id(pet.getId())
                .name(pet.getName())
                .species(pet.getBreed().getSpecies())
                .breed(pet.getBreed().getName())
                .gender(pet.getGender())
                .weight(pet.getWeight())
                .build();
    }
}
