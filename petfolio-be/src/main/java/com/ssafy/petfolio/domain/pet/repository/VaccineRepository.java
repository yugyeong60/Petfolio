package com.ssafy.petfolio.domain.pet.repository;

import com.ssafy.petfolio.domain.pet.entity.Vaccine;
import org.springframework.data.jpa.repository.JpaRepository;

public interface VaccineRepository extends JpaRepository<Vaccine, Integer> {
}
