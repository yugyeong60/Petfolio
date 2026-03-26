package com.ssafy.petfolio.domain.card.projection.consumable.repository;

import com.ssafy.petfolio.domain.card.projection.consumable.entity.Consumable;
import com.ssafy.petfolio.domain.user.entity.UserGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ConsumableRepository extends JpaRepository<Consumable, Integer> {

    @Query("SELECT c FROM Consumable c JOIN FETCH c.category WHERE c.userGroup = :userGroup")
    List<Consumable> findAllByUserGroupWithCategory(@Param("userGroup") UserGroup userGroup);

    @Query("SELECT c FROM Consumable c JOIN FETCH c.category JOIN FETCH c.userGroup WHERE c.id = :id")
    Optional<Consumable> findByIdWithCategoryAndGroup(@Param("id") Integer id);
}
