package com.ssafy.petfolio.domain.wallet.entity;

import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "accounts")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Account extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id", nullable = false)
    private UserGroup userGroup;

    @Column(name = "bank_name", length = 64, nullable = false)
    private String bankName;

    @Column(name = "real_account_number", length = 64, nullable = false)
    private String realAccountNumber;

    @Column(name = "fintech_use_num", length = 64, nullable = false)
    private String fintechUseNum;
}