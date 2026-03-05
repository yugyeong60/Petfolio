package com.ssafy.petfolio.domain.wallet.repository;

import com.ssafy.petfolio.domain.wallet.entity.Pocket;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PocketRepository extends JpaRepository<Pocket, Integer> {
}
