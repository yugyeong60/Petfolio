package com.ssafy.petfolio.domain.pet.dto.response;

import com.ssafy.petfolio.domain.pet.entity.Gender;
import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.pet.entity.Species;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class PetInfoResponse {
    String name;
    Species species;
    String breed;
    Gender gender;
    BigDecimal weight;

    public static PetInfoResponse from(Pet pet) {
        return PetInfoResponse.builder()
                .name(pet.getName())
                .species(pet.getBreed().getSpecies())
                .breed(pet.getBreed().getName())
                .gender(pet.getGender())
                .weight(pet.getWeight())
                .build();
    }

}
