package com.ssafy.petfolio.domain.ledger.repository;

import com.ssafy.petfolio.domain.ledger.entity.Ledger;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LedgerRepository extends JpaRepository<Ledger, Long> {
}
