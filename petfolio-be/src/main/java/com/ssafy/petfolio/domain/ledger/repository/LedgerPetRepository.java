package com.ssafy.petfolio.domain.ledger.repository;

import com.ssafy.petfolio.domain.ledger.entity.LedgerPet;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LedgerPetRepository extends JpaRepository<LedgerPet, Long> {
}
