package com.ssafy.petfolio.domain.user.repository;

import com.ssafy.petfolio.domain.user.entity.UserGroup;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserGroupRepository extends JpaRepository<UserGroup, Integer> {
}
