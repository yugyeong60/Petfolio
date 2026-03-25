package com.ssafy.petfolio.domain.transaction.repository;

import com.ssafy.petfolio.domain.card.CardUsageCount;
import com.ssafy.petfolio.domain.transaction.entity.Transaction;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Slice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    @Query("SELECT t.transactionUniqueNo FROM Transaction t WHERE t.card.id = :cardId")
    List<String> findTransactionUniqueNosByCardId(@Param("cardId") Integer cardId);

    @EntityGraph(attributePaths = {"category"})
    Slice<Transaction> findSliceByCardId(Integer cardId, Pageable pageable);

    @Query("SELECT t.card.id AS cardId, COUNT(t.id) AS usageCount " +
            "FROM Transaction t " +
            "WHERE t.card.user.id = :userId " +
            "AND t.transactionDate >= :startDate AND t.transactionDate < :endDate " +
            "GROUP BY t.card.id")
    List<CardUsageCount> countMonthlyTransactionsByUserId(
            @Param("userId") Integer userId,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate);
}
