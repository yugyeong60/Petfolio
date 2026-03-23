package com.ssafy.petfolio.domain.pet.entity;

import lombok.Getter;

@Getter
public enum LifeStageType {
    PUPPY("유년기"),
    JUNIOR("청년기"),
    ADULT("중년기"),
    SENIOR("노년기");

    private final String description;
    LifeStageType(String description) { this.description = description; }

}
