package com.ssafy.petfolio.domain.pet.repository;

import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.pet.entity.PetStatus;
import com.ssafy.petfolio.domain.user.entity.UserGroup;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PetRepository extends JpaRepository<Pet, Integer> {
    List<Pet> findByUserGroupAndStatus(UserGroup userGroup, PetStatus status);

    Optional<Pet> findByIdAndStatus(Integer integer, PetStatus status);
}
