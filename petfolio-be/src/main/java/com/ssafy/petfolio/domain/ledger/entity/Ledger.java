package com.ssafy.petfolio.domain.ledger.entity;

import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.wallet.entity.Pocket;
import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "ledgers")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Ledger extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pocket_id", nullable = false)
    private Pocket pocket;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(name = "consumable_id")
    private Integer consumableId; // 느슨한 연결

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private LedgerType type;

    @Column(nullable = false)
    private Long amount; // 거래 금액 BIGINT

    @Column(name = "balance_snapshot", nullable = false)
    private Long balanceSnapshot; // 스냅샷 BIGINT 필수

    @Column(name = "transaction_date", nullable = false)
    private LocalDateTime transactionDate;

    @Column(length = 256)
    private String memo;
}