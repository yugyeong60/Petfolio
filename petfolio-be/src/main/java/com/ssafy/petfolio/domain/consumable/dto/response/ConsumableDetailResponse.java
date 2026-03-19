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

    // 이 소모품을 사용하는 반려동물 정보 리스트
    private List<PetSimpleInfo> pets;

    // 엔티티를 DTO로 변환하는 정적 팩토리 메서드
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

    // 반려동물 기본 정보를 담기 위한 내부 DTO 클래스 (실제 Pet 도메인의 DTO로 교체하셔도 됩니다)
    @Getter
    @Builder
    public static class PetSimpleInfo {
        private Integer petId;
        private String petName;
        // private String profileImageUrl; // 필요하다면 추가

        public static PetSimpleInfo from(Pet pet) {
            return PetSimpleInfo.builder()
                    .petId(pet.getId())
                    .petName(pet.getName()) // Pet 엔티티에 getName()이 있다고 가정했습니다.
                    .build();
        }
    }
}