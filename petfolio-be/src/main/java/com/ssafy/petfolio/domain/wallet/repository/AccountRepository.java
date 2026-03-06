package com.ssafy.petfolio.domain.wallet.repository;

import com.ssafy.petfolio.domain.wallet.entity.Account;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AccountRepository extends JpaRepository<Account, Integer> {
}
