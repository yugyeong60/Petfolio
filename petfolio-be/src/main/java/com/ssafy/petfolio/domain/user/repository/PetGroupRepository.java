package com.ssafy.petfolio.domain.user.repository;

import com.ssafy.petfolio.domain.user.entity.PetGroup;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PetGroupRepository extends JpaRepository<PetGroup, Integer> {
}
