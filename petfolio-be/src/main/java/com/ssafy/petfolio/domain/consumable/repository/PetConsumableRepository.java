package com.ssafy.petfolio.domain.consumable.repository;

import com.ssafy.petfolio.domain.consumable.entity.Consumable;
import com.ssafy.petfolio.domain.consumable.entity.PetConsumable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface PetConsumableRepository extends JpaRepository<PetConsumable, Integer> {

        @Query("SELECT pc FROM PetConsumable pc JOIN FETCH pc.pet WHERE pc.consumable = :consumable")
        List<PetConsumable> findAllByConsumableWithPet(@Param("consumable") Consumable consumable);

        @Modifying(clearAutomatically = true)
        @Query("DELETE FROM PetConsumable pc WHERE pc.consumable = :consumable")
        void deleteAllByConsumable(@Param("consumable") Consumable consumable);
}
