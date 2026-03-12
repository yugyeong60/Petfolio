package com.ssafy.petfolio.domain.pet.dto.Request;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.ssafy.petfolio.domain.pet.entity.Gender;
import com.ssafy.petfolio.domain.pet.entity.Species;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@NoArgsConstructor
public class PetUpdateRequest {

        private String name;

        private Gender gender;

        private Species species;

        private String breed;

        private LocalDate birthdate;

        private BigDecimal weight;

        @JsonProperty("is_neutered")
        private Boolean isNeutered;

        private String memo;
}
