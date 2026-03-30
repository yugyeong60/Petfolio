package com.ssafy.petfolio.domain.pet.entity;

import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "pets")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Pet extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "breed_id", nullable = false)
    private Breed breed;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pet_life_stage_id")
    private PetLifeStage petLifeStage;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id", nullable = false)
    private UserGroup userGroup;

    @Column(length = 64, nullable = false)
    private String name;

    @Column(nullable = false)
    private LocalDate birthdate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Gender gender;

    @Column(precision = 5, scale = 2, nullable = false)
    private BigDecimal weight; // DECIMAL(5,2)

    @Column(name = "image_url", columnDefinition = "TEXT")
    private String imageUrl;

    @Column(name = "is_neutered", nullable = false)
    private Boolean isNeutered;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PetStatus status;

    private String memo;

    @Builder
    public Pet(Breed breed, PetLifeStage petLifeStage, UserGroup userGroup, String name, LocalDate birthdate,
               Gender gender, BigDecimal weight, String imageUrl, Boolean isNeutered, String memo) {
        this.breed = breed;
        this.petLifeStage = petLifeStage;
        this.userGroup = userGroup;
        this.name = name;
        this.birthdate = birthdate;
        this.gender = gender;
        this.weight = weight;
        this.imageUrl = imageUrl;
        this.isNeutered = isNeutered;
        this.memo = memo;
        this.status = PetStatus.ACTIVE;
    }

    public void update(Breed breed, String name, Gender gender, LocalDate birthdate,
                       BigDecimal weight, Boolean isNeutered, String memo) {
        if (breed != null) {
            this.breed = breed;
        }
        if (name != null && !name.isBlank()) {
            this.name = name;
        }
        if (gender != null) {
            this.gender = gender;
        }
        if (birthdate != null) {
            this.birthdate = birthdate;
        }
        if (weight != null) {
            this.weight = weight;
        }
        if (isNeutered != null) {
            this.isNeutered = isNeutered;
        }
        if (memo != null) {
            this.memo = memo;
        }
    }
    public void delete() {
        this.status = PetStatus.INACTIVE;
    }

    public boolean isOwnedBy(UserGroup targetGroup) {
        if (this.userGroup == null || targetGroup == null) {
            return false;
        }
        return this.userGroup.getId().equals(targetGroup.getId());
    }

    public void updateImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public void updateLifeStage(PetLifeStage targetLifeStage) {
        this.petLifeStage = targetLifeStage;
    }
}
