package com.ssafy.petfolio.domain.transaction.repository;

import com.ssafy.petfolio.domain.transaction.entity.Transaction;
import io.lettuce.core.dynamic.annotation.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    // 특정 카드의 기존 결제 고유번호 목록
    @Query("SELECT t.transactionUniqueNo FROM Transaction t WHERE t.card.id = :cardId")
    List<String> findTransactionUniqueNosByCardId(@Param("cardId") Integer cardId);
}
