package com.ssafy.petfolio.domain.transaction.repository;

import com.ssafy.petfolio.domain.transaction.entity.TransactionDetail;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface TransactionDetailRepository extends JpaRepository<TransactionDetail, Long> {
    List<TransactionDetail> findByTransactionId(Long id);
    boolean existsByTransactionId(Long id);
    @Query("SELECT td FROM TransactionDetail td " +
            "JOIN FETCH td.category c " +
            "LEFT JOIN FETCH td.detailPets dp " +
            "LEFT JOIN FETCH dp.pet p " +
            "WHERE td.transaction.id = :transactionId")
    List<TransactionDetail> findByTransactionIdWithAllRelations(@Param("transactionId") Long transactionId);
}
