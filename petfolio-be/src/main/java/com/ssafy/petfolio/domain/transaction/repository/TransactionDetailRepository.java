package com.ssafy.petfolio.domain.transaction.repository;

import com.ssafy.petfolio.domain.transaction.entity.TransactionDetail;
import com.ssafy.petfolio.domain.transaction.general.ExpenseRankProjection;
import com.ssafy.petfolio.domain.transaction.general.PetCategoryExpenseProjection;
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

    // 1. 멤버별 결제 합계
    @Query("SELECT u.id AS id, u.name AS name, u.nickname AS nickname, u.imageUrl AS profileImageUrl, SUM(td.amount) AS totalAmount " +
            "FROM TransactionDetail td " +
            "JOIN td.transaction t " +
            "JOIN t.card c " +
            "JOIN c.user u " +
            "WHERE td.group.id = :groupId " +
            "AND t.transactionDate >= :startDate AND t.transactionDate < :endDate " +
            "GROUP BY u.id, u.name, u.nickname, u.imageUrl " +
            "ORDER BY totalAmount DESC")
    List<ExpenseRankProjection> findMemberRankings(@Param("groupId") Integer groupId, @Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    // 2. 카테고리별 결제 합계
    @Query("SELECT cat.id AS id, cat.name AS name, SUM(td.amount) AS totalAmount " +
            "FROM TransactionDetail td " +
            "JOIN td.category cat " +
            "JOIN td.transaction t " +
            "WHERE td.group.id = :groupId " +
            "AND t.transactionDate >= :startDate AND t.transactionDate < :endDate " +
            "GROUP BY cat.id, cat.name " +
            "ORDER BY totalAmount DESC")
    List<ExpenseRankProjection> findCategoryExpenses(@Param("groupId") Integer groupId, @Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    // 3. 펫별 결제 합계
    @Query("SELECT p.id AS id, p.name AS name, SUM(dp.allocatedAmount) AS totalAmount " +
            "FROM TransactionDetailPet dp " +
            "JOIN dp.transactionDetail td " +
            "JOIN dp.pet p " +
            "JOIN td.transaction t " +
            "WHERE td.group.id = :groupId " +
            "AND t.transactionDate >= :startDate AND t.transactionDate < :endDate " +
            "GROUP BY p.id, p.name " +
            "ORDER BY totalAmount DESC")
    List<ExpenseRankProjection> findPetExpenses(@Param("groupId") Integer groupId, @Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    // 4. 펫 태깅 없는 일반 결제 합계
    @Query("SELECT SUM(td.amount) " +
            "FROM TransactionDetail td " +
            "JOIN td.transaction t " +
            "WHERE td.group.id = :groupId " +
            "AND t.transactionDate >= :startDate AND t.transactionDate < :endDate " +
            "AND td.detailPets IS EMPTY")
    Long findCommonExpense(@Param("groupId") Integer groupId, @Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);

    @Query("SELECT p.id AS petId, p.name AS petName, cat.id AS categoryId, cat.name AS categoryName, SUM(dp.allocatedAmount) AS amount " +
            "FROM TransactionDetailPet dp " +
            "JOIN dp.transactionDetail td " +
            "JOIN dp.pet p " +
            "JOIN td.category cat " +
            "JOIN td.transaction t " +
            "WHERE td.group.id = :groupId " +
            "AND t.transactionDate >= :startDate AND t.transactionDate < :endDate " +
            "GROUP BY p.id, p.name, cat.id, cat.name " +
            "ORDER BY p.id ASC, amount DESC")
    List<PetCategoryExpenseProjection> findPetCategoryExpenses(@Param("groupId") Integer groupId, @Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate);
}
