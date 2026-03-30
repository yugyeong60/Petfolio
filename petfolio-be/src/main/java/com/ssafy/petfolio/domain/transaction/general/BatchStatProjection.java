package com.ssafy.petfolio.domain.transaction.general;

import com.ssafy.petfolio.domain.pet.entity.Species;

public interface BatchStatProjection {
    Species getSpecies();
    Integer getBreedId();
    Long getAverageAmount();
    Long getStandardDeviation();
}
