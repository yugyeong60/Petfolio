package com.ssafy.petfolio.domain.user.repository;

import com.ssafy.petfolio.domain.user.entity.Account;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AccountRepository extends JpaRepository<Account, Integer> {
}
