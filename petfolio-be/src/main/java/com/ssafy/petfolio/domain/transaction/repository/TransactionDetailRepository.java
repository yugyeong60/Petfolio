package com.ssafy.petfolio.domain.transaction.repository;

import com.ssafy.petfolio.domain.transaction.entity.TransactionDetail;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDateTime;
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

    @Query("SELECT td FROM TransactionDetail td " +
            "JOIN FETCH td.transaction t " +
            "WHERE td.group.id = :groupId " +
            "AND t.transactionDate >= :startDate AND t.transactionDate < :endDate")
    List<TransactionDetail> findMonthlySummaryByGroupId(
            @Param("groupId") Integer groupId,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );


    @Query("SELECT DISTINCT td FROM TransactionDetail td " +
            "JOIN FETCH td.transaction t " +
            "JOIN FETCH t.card c " +
            "JOIN FETCH c.user u " +
            "JOIN FETCH td.category cat " +
            "LEFT JOIN FETCH td.detailPets dp " +
            "LEFT JOIN FETCH dp.pet p " +
            "WHERE td.group.id = :groupId " +
            "AND t.transactionDate >= :startDate AND t.transactionDate < :endDate " +
            "ORDER BY t.transactionDate DESC") // 최신 결제순 정렬
    List<TransactionDetail> findDailyLedgerByGroupId(
            @io.lettuce.core.dynamic.annotation.Param("groupId") Integer groupId,
            @io.lettuce.core.dynamic.annotation.Param("startDate") LocalDateTime startDate,
            @io.lettuce.core.dynamic.annotation.Param("endDate") LocalDateTime endDate
    );
}
