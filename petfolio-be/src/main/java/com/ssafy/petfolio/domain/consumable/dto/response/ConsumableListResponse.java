package com.ssafy.petfolio.domain.consumable.dto.response;

import com.ssafy.petfolio.domain.consumable.entity.Consumable;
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
                .categoryName(consumable.getCategory().getName()) // N+1 문제 방지를 위해 Fetch Join 필요
                .name(consumable.getName())
                .purchaseCycleDays(consumable.getPurchaseCycleDays())
                .lastPurchaseDate(consumable.getLastPurchaseDate())
                .nextPurchaseDate(consumable.getNextPurchaseDate())
                .purchaseUrl(consumable.getPurchaseUrl())
                .build();
    }
}
