package com.ssafy.petfolio.domain.wallet.entity;

import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "group_wallets")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class GroupWallet extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id", nullable = false)
    private UserGroup userGroup;

    @Column(name = "total_balance", nullable = false)
    private Long totalBalance;

    @Version
    @Column(nullable = false)
    private Integer version; // 동시성 제어용 낙관적 락
}