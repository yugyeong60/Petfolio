package com.ssafy.petfolio.domain.transaction.repository;

import com.ssafy.petfolio.domain.transaction.entity.TransactionDetailPet;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TransactionDetailPetRepository extends JpaRepository<TransactionDetailPet, Long> {
}
