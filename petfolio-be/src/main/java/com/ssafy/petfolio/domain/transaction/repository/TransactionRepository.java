package com.ssafy.petfolio.domain.transaction.repository;

import com.ssafy.petfolio.domain.transaction.entity.Transaction;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.repository.query.Param;
import org.springframework.data.domain.Slice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import org.springframework.data.domain.Pageable;

import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    @Query("SELECT t.transactionUniqueNo FROM Transaction t WHERE t.card.id = :cardId")
    List<String> findTransactionUniqueNosByCardId(@Param("cardId") Integer cardId);

    @EntityGraph(attributePaths = {"category"})
    Slice<Transaction> findSliceByCardId(Integer cardId, Pageable pageable);

    @Modifying
    @Query("DELETE FROM Transaction t WHERE t.card.id = :cardId")
    void deleteByCardId(@Param("cardId") Integer cardId);

    @Query("SELECT t.transactionUniqueNo FROM Transaction t WHERE t.card.id = :cardId AND t.transactionUniqueNo IN :uniqueNos")
    List<String> findExistingUniqueNos(@Param("cardId") Integer cardId, @Param("uniqueNos") List<String> uniqueNos);
}
