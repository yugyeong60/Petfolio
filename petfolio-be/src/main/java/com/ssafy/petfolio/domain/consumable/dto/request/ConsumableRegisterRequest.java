package com.ssafy.petfolio.domain.card.projection.consumable.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.util.List;

@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class ConsumableRegisterRequest {
    @NotNull(message = "카테고리 ID는 필수입니다.")
    private Integer categoryId;

    @NotBlank(message = "소모품 이름은 필수입니다.")
    private String name;

    @NotNull(message = "구매 주기는 필수입니다.")
    @Min(value = 1, message = "구매 주기는 1일 이상이어야 합니다.")
    private Integer purchaseCycleDays;

    private LocalDate lastPurchaseDate;

    private LocalDate nextPurchaseDate;

    private String purchaseUrl;

    private List<Integer> petIds;
}
