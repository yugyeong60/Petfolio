package com.ssafy.petfolio.domain.transaction.repository;

import com.ssafy.petfolio.domain.transaction.entity.TransactionDetail;
import com.ssafy.petfolio.domain.transaction.entity.TransactionDetailPet;
import io.lettuce.core.dynamic.annotation.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface TransactionDetailPetRepository extends JpaRepository<TransactionDetailPet, Long> {
    @Modifying
    @Query("DELETE FROM TransactionDetailPet tdp WHERE tdp.transactionDetail IN :details")
    void deleteByTransactionDetailIn(@Param("details") List<TransactionDetail> details);

    @Modifying
    @Query("DELETE FROM TransactionDetailPet tdp WHERE tdp.transactionDetail.id IN (SELECT td.id FROM TransactionDetail td WHERE td.transaction.id = :transactionId)")
    void deleteByTransactionId(@Param("transactionId") Long transactionId);

    @Modifying
    @Query("DELETE FROM TransactionDetailPet tdp WHERE tdp.transactionDetail.id IN (SELECT td.id FROM TransactionDetail td WHERE td.transaction.card.id = :cardId)")
    void deleteByCardId(@Param("cardId") Integer cardId);

}
