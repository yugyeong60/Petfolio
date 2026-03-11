package com.ssafy.petfolio.domain.user.repository;

import com.ssafy.petfolio.domain.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Integer> {
}
