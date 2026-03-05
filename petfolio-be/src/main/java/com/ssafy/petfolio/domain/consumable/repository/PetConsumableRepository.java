package com.ssafy.petfolio.domain.consumable.repository;

import com.ssafy.petfolio.domain.consumable.entity.PetConsumable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PetConsumableRepository extends JpaRepository<PetConsumable, Integer> {
}
