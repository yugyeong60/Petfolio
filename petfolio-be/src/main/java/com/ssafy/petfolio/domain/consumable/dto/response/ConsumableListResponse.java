package com.ssafy.petfolio.domain.card.projection.consumable.dto.response;

import com.ssafy.petfolio.domain.card.projection.consumable.entity.Consumable;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;


@Getter
@Builder
public class ConsumableListResponse {

    private Integer id;
    private Integer categoryId;
    private String categoryName;
    private String name;
    private Integer purchaseCycleDays;
    private LocalDate lastPurchaseDate;
    private LocalDate nextPurchaseDate;
    private String purchaseUrl;

    public static ConsumableListResponse from(Consumable consumable) {
        return ConsumableListResponse.builder()
                .id(consumable.getId())
                .categoryId(consumable.getCategory().getId())
                .categoryName(consumable.getCategory().getName())
                .name(consumable.getName())
                .purchaseCycleDays(consumable.getPurchaseCycleDays())
                .lastPurchaseDate(consumable.getLastPurchaseDate())
                .nextPurchaseDate(consumable.getNextPurchaseDate())
                .purchaseUrl(consumable.getPurchaseUrl())
                .build();
    }
}
