package com.ssafy.petfolio.domain.pet.entity;

import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(
    name = "pet_life_stage_checklists",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_pet_life_stage_checklist_pet_stage",
            columnNames = {"pet_id", "pet_life_stage_id"}
        )
    }
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PetLifeStageChecklist extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pet_id", nullable = false)
    private Pet pet;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pet_life_stage_id", nullable = false)
    private PetLifeStage petLifeStage;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "json")
    private List<ItemStatus> statuses = new ArrayList<>();

    @Getter
    @NoArgsConstructor
    public static class ItemStatus {
        private String category;
        private String description;
        private Boolean isChecked;

        @Builder
        public ItemStatus(String category, String description, Boolean isChecked) {
            this.category = category;
            this.description = description;
            this.isChecked = isChecked;
        }
        
        public void updateStatus(Boolean isChecked) {
            this.isChecked = isChecked;
        }
    }

    @Builder
    public PetLifeStageChecklist(Pet pet, PetLifeStage petLifeStage, List<ItemStatus> statuses) {
        this.pet = pet;
        this.petLifeStage = petLifeStage;
        if (statuses != null) {
            this.statuses = statuses;
        }
    }

    public void updateStatuses(List<ItemStatus> statuses) {
        this.statuses = statuses;
    }
}
