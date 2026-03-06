package com.ssafy.petfolio.domain.consumable.repository;

import com.ssafy.petfolio.domain.consumable.entity.Consumable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ConsumableRepository extends JpaRepository<Consumable, Integer> {
}
