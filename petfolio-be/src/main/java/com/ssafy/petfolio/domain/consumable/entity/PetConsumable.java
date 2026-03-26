package com.ssafy.petfolio.domain.card.projection.consumable.entity;

import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "pet_consumables")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PetConsumable extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "consumable_id", nullable = false)
    private Consumable consumable;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pet_id", nullable = false)
    private Pet pet;

    @Builder
    public PetConsumable(Consumable consumable, Pet pet) {
        this.consumable = consumable;
        this.pet = pet;
    }
}
