package com.ssafy.petfolio.domain.wallet.entity;

import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "pockets")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Pocket extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "wallet_id", nullable = false)
    private GroupWallet groupWallet;

    @Column(length = 64, nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PocketType type;

    @Column(name = "pocket_balance", nullable = false)
    private Long pocketBalance;

    @Column(nullable = false)
    private Integer priority;

    @Version
    @Column(nullable = false)
    private Integer version; // 낙관적 락 필수
}