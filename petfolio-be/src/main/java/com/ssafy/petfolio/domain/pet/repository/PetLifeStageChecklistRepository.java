package com.ssafy.petfolio.domain.pet.repository;

import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.pet.entity.PetLifeStage;
import com.ssafy.petfolio.domain.pet.entity.PetLifeStageChecklist;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PetLifeStageChecklistRepository extends JpaRepository<PetLifeStageChecklist, Integer> {
    
    Optional<PetLifeStageChecklist> findByPetAndPetLifeStage(Pet pet, PetLifeStage petLifeStage);
    
    List<PetLifeStageChecklist> findByPet(Pet pet);
}
