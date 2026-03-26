package com.ssafy.petfolio.domain.transaction.entity;

import com.ssafy.petfolio.domain.card.entity.Card;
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
    private Category category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "card_id", nullable = false)
    private Card card;
    
    @Column(nullable = false)
    private Long amount;

    @Column(name = "transaction_unique_no", unique = true, nullable = false)
    private String transactionUniqueNo;

    @Column(name = "merchant_name", length = 128)
    private String merchantName;

    @Column(name = "is_pet_expense", nullable = false)
    private Boolean isPetExpense;

    @Column(name = "is_classified", nullable = false)
    private Boolean isClassified;

    @Column(name = "transaction_date", nullable = false)
    private LocalDateTime transactionDate;

    @Column(name = "is_ai_classified", nullable = false)
    private Boolean isAiClassified;

    public void updatePetExpense(boolean isPetExpense) {
        this.isPetExpense = isPetExpense;
    }

    public void updateCategory(Category category) {
        this.category = category;
    }

    public void updateClassification(boolean isClassified) {
        this.isClassified = isClassified;
    }

    public void updateAiAnalysisResult(boolean isPet, Category category) {
        this.isPetExpense = isPet;
        this.category = category;
        this.isAiClassified = true; // AI 처리 완료 도장 쾅!
    }

    // 수동으로 분류 리셋
    public void resetClassification() {
        this.isClassified = true;
        this.isAiClassified = true;
        this.isPetExpense = false;
        this.category = null;
    }
}
