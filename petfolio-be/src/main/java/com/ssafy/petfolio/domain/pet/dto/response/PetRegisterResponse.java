package com.ssafy.petfolio.domain.pet.dto.response;

import com.ssafy.petfolio.domain.pet.entity.Gender;
import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.pet.entity.Species;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class PetRegisterResponse {

    Integer id;
    String name;
    Species species;
    String breed;
    Gender gender;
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
