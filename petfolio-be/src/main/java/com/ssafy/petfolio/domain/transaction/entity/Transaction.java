package com.ssafy.petfolio.domain.transaction.entity;

import com.ssafy.petfolio.domain.user.entity.Card;
import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "transactions")
@Getter
@Builder
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Transaction extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id")
    private Category category; // AI 1차 분류 실패 시 null이 들어갈 수 있음

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "card_id", nullable = false)
    private Card card;
    
    @Column(nullable = false)
    private Long amount;

    @Column(name = "transaction_unique_no", unique = true, nullable = false)
    private String transactionUniqueNo; // 멱등성 검사를 위한 고유 결제 번호

    @Column(name = "merchant_name", length = 128)
    private String merchantName;

    @Column(name = "is_pet_expense", nullable = false)
    private Boolean isPetExpense; // AI가 펫 지출로 분류했는지 여부

    @Column(name = "is_classified", nullable = false)
    private Boolean isClassified; // 사용자 분류 여부

    @Column(name = "transaction_date", nullable = false)
    private LocalDateTime transactionDate;

    public void updatePetExpense(boolean isPetExpense) {
        this.isPetExpense = isPetExpense;
    }
}
