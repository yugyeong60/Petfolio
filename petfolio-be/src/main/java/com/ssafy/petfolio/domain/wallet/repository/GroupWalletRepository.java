package com.ssafy.petfolio.domain.wallet.repository;

import com.ssafy.petfolio.domain.wallet.entity.GroupWallet;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GroupWalletRepository extends JpaRepository<GroupWallet, Integer> {
}
