package com.ssafy.petfolio.domain.consumable.dto.response;

import com.ssafy.petfolio.domain.consumable.entity.Consumable;
import com.ssafy.petfolio.domain.pet.entity.Pet;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;
import java.util.List;

@Getter
@Builder
public class ConsumableDetailResponse {

    private Integer id;
    private Integer categoryId;
    private String categoryName;
    private String name;
    private Integer purchaseCycleDays;
    private LocalDate lastPurchaseDate;
    private LocalDate nextPurchaseDate;
    private String purchaseUrl;

    private List<PetSimpleInfo> pets;

    public static ConsumableDetailResponse of(Consumable consumable, List<Pet> mappedPets) {
        List<PetSimpleInfo> petInfos = mappedPets.stream()
                .map(PetSimpleInfo::from)
                .toList();

        return ConsumableDetailResponse.builder()
                .id(consumable.getId())
                .categoryId(consumable.getCategory().getId())
                .categoryName(consumable.getCategory().getName())
                .name(consumable.getName())
                .purchaseCycleDays(consumable.getPurchaseCycleDays())
                .lastPurchaseDate(consumable.getLastPurchaseDate())
                .nextPurchaseDate(consumable.getNextPurchaseDate())
                .purchaseUrl(consumable.getPurchaseUrl())
                .pets(petInfos)
                .build();
    }

    @Getter
    @Builder
    public static class PetSimpleInfo {
        private Integer petId;
        private String petName;

        public static PetSimpleInfo from(Pet pet) {
            return PetSimpleInfo.builder()
                    .petId(pet.getId())
                    .petName(pet.getName())
                    .build();
        }
    }
}
