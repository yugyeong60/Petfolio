package com.ssafy.petfolio.domain.consumable.entity;

import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Entity
@Table(name = "consumables")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Consumable extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id", nullable = false)
    private UserGroup userGroup;

    @Column(length = 256, nullable = false)
    private String name;

    @Column(name = "purchase_cycle_days", nullable = false)
    private Integer purchaseCycleDays;

    @Column(name = "last_purchase_date")
    private LocalDate lastPurchaseDate;

    @Column(name = "next_purchase_date")
    private LocalDate nextPurchaseDate;

    @Column(name = "purchase_url", columnDefinition = "TEXT")
    private String purchaseUrl;
}