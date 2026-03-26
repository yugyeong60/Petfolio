package com.ssafy.petfolio.domain.card.projection.consumable.entity;

import com.ssafy.petfolio.domain.transaction.entity.Category;
import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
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
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    @Column(length = 256, nullable = false)
    private String name;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id", nullable = false)
    private UserGroup userGroup;

    @Column(name = "purchase_cycle_days", nullable = false)
    private Integer purchaseCycleDays;

    @Column(name = "last_purchase_date")
    private LocalDate lastPurchaseDate;

    @Column(name = "next_purchase_date")
    private LocalDate nextPurchaseDate;

    @Column(name = "purchase_url", columnDefinition = "TEXT")
    private String purchaseUrl;

    @Builder
    public Consumable(Category category, UserGroup userGroup, String name,
                      Integer purchaseCycleDays, LocalDate lastPurchaseDate,
                      LocalDate nextPurchaseDate, String purchaseUrl) {
        this.category = category;
        this.userGroup = userGroup;
        this.name = name;
        this.purchaseCycleDays = purchaseCycleDays;
        this.lastPurchaseDate = lastPurchaseDate;
        this.nextPurchaseDate = nextPurchaseDate;
        this.purchaseUrl = purchaseUrl;
    }
    public boolean isOwnedBy(UserGroup targetGroup) {

        if (this.userGroup == null || targetGroup == null) {
            return false;
        }

        return this.userGroup.getId().equals(targetGroup.getId());
    }
    public void update(Category category, String name, Integer purchaseCycleDays,
                       LocalDate lastPurchaseDate, LocalDate nextPurchaseDate, String purchaseUrl) {
        this.category = category;
        this.name = name;
        this.purchaseCycleDays = purchaseCycleDays;
        this.lastPurchaseDate = lastPurchaseDate;
        this.nextPurchaseDate = nextPurchaseDate;
        this.purchaseUrl = purchaseUrl;
    }
}
