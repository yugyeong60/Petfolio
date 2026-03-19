package com.ssafy.petfolio.domain.consumable.dto.request;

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
public class ConsumableUpdateRequest {

        private Integer categoryId;

        private String name;

        @Min(value = 1, message = "구매 주기는 1일 이상이어야 합니다.")
        private Integer purchaseCycleDays;

        private LocalDate lastPurchaseDate;

        private LocalDate nextPurchaseDate;

        private String purchaseUrl;

        private List<Integer> petIds;
}
