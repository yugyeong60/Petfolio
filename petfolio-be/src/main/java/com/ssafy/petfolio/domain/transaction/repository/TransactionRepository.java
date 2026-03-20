package com.ssafy.petfolio.domain.transaction.repository;

import com.ssafy.petfolio.domain.transaction.entity.Transaction;
import io.lettuce.core.dynamic.annotation.Param;
import org.springframework.data.domain.Slice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import org.springframework.data.domain.Pageable;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    @Query("SELECT t.transactionUniqueNo FROM Transaction t WHERE t.card.id = :cardId")
    List<String> findTransactionUniqueNosByCardId(@Param("cardId") Integer cardId);

    @Query("SELECT t FROM Transaction t LEFT JOIN FETCH t.category WHERE t.card.id = :cardId")
    Slice<Transaction> findSliceByCardId(@Param("cardId") Integer cardId, Pageable pageable);
}
