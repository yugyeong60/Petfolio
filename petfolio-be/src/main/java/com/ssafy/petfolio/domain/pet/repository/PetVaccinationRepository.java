package com.ssafy.petfolio.domain.pet.repository;

import com.ssafy.petfolio.domain.pet.entity.PetVaccination;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PetVaccinationRepository extends JpaRepository<PetVaccination, Integer> {
}
