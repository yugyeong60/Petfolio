package com.ssafy.petfolio.domain.pet.repository;

import com.ssafy.petfolio.domain.pet.entity.PetDisease;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PetDiseaseRepository extends JpaRepository<PetDisease, Integer> {
}
