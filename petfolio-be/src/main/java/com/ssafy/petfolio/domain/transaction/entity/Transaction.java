package com.ssafy.petfolio.domain.transaction.entity;

import com.ssafy.petfolio.domain.user.entity.Account;
import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "transactions")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Transaction extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category category; // AI 1차 분류 실패 시 null이 들어갈 수 있음

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "account_id", nullable = false)
    private Account account;

    @Column(nullable = false)
    private Long amount;

    @Column(name = "merchant_name", length = 128)
    private String merchantName;

    @Column(name = "is_pet_expense", nullable = false)
    private Boolean isPetExpense; // AI가 펫 지출로 분류했는지 여부

    @Column(name = "transaction_date", nullable = false)
    private LocalDateTime transactionDate;
}