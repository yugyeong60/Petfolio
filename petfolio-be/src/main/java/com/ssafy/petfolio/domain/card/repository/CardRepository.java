package com.ssafy.petfolio.domain.card.repository;

import com.ssafy.petfolio.domain.card.entity.Card;
import com.ssafy.petfolio.domain.card.projection.CardSummaryProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CardRepository extends JpaRepository<Card, Integer> {
    Optional<Card> findByUserIdAndIsManualTrue(Integer userId);
    @Query("SELECT c.id AS cardId, c.cardNo AS cardNo, c.cardIssuerName AS cardIssuerName, c.cardName AS cardName, c.isManual AS isManual, " +
            "c.cardNickname AS cardNickname, c.cardValidityPeriod AS cardValidityPeriod, " +
            "COALESCE(SUM(CASE WHEN YEAR(t.transactionDate) = :year AND MONTH(t.transactionDate) = :month THEN t.amount ELSE 0 END), 0) AS monthlyTotalAmount, " +
            "SUM(CASE WHEN YEAR(t.transactionDate) = :year AND MONTH(t.transactionDate) = :month THEN 1 ELSE 0 END) AS monthlyTransactionCount " +
            "FROM Card c LEFT JOIN Transaction t ON c.id = t.card.id " +
            "WHERE c.user.id = :userId " +
            "GROUP BY c.id, c.cardNo, c.cardIssuerName, c.cardName, c.isManual, c.cardNickname, c.cardValidityPeriod")
    List<CardSummaryProjection> findCardListWithMonthlySummary(
            @Param("userId") Integer userId,
            @Param("year") int year,
            @Param("month") int month
    );
}
