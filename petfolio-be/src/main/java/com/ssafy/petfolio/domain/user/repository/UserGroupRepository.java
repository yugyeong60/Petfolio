package com.ssafy.petfolio.domain.user.repository;

import com.ssafy.petfolio.domain.user.entity.UserGroup;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UserGroupRepository extends JpaRepository<UserGroup, Integer> {
    Optional<UserGroup> findByInviteCode(String inviteCode);
    boolean existsByInviteCode(String inviteCode);
}
