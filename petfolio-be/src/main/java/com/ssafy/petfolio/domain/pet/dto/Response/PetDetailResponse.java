package com.ssafy.petfolio.domain.pet.dto.Response;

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

@Getter
@Builder
public class PetDetailResponse {

    private Integer id;
    private String name;
    private Gender gender;
    private Species species;
    private String breed;
    private LocalDate birthdate;
    private BigDecimal weight;

    @JsonProperty("is_neutered")
    private Boolean isNeutered;

    private String memo;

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
                .createdAt(pet.getCreatedAt())
                .build();
    }
}