package com.ssafy.petfolio.domain.pet.repository;

import com.ssafy.petfolio.domain.pet.entity.Breed;
import com.ssafy.petfolio.domain.pet.entity.Species;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface BreedRepository extends JpaRepository<Breed, Integer> {
    Optional<Breed> findBySpeciesAndName(Species species, String name);
}
