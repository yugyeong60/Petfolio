package com.ssafy.petfolio.domain.pet.dto.response;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.ssafy.petfolio.domain.pet.entity.Gender;
import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.pet.entity.Species;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "반려동물 상세 조회 응답 DTO")
@Getter
@Builder
public class PetDetailResponse {

    @Schema(description = "반려동물 ID", example = "1")
    private Integer id;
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

    @Schema(description = "이미지 URL", example = "https://example.com/image.jpg")
    @JsonProperty("image_url")
    private String imageUrl;

    @Schema(description = "등록 일시", example = "2023-10-01T12:00:00Z")
    @JsonProperty("created_at")
    @JsonFormat(shape = JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss'Z'", timezone = "UTC")
    private LocalDateTime createdAt;

    public static PetDetailResponse from(Pet pet) {
        return PetDetailResponse.builder()
                .id(pet.getId())
                .name(pet.getName())
                .gender(pet.getGender())
                .species(pet.getBreed().getSpecies())
                .breed(pet.getBreed().getName())
                .birthdate(pet.getBirthdate())
                .weight(pet.getWeight())
                .isNeutered(pet.getIsNeutered())
                .memo(pet.getMemo())
                .imageUrl(pet.getImageUrl())
                .createdAt(pet.getCreatedAt())
                .build();
    }
}
