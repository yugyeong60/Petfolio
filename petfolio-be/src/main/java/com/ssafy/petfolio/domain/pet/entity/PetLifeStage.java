package com.ssafy.petfolio.domain.pet.entity;


import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.List;

@Entity
@Table(
    name = "pet_life_stages",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_pet_life_stage_breed_type",
            columnNames = {"breed_id", "stage_type"}
        )
    }
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class PetLifeStage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // 품종과의 관계 (N:1)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "breed_id")
    private Breed breed;

    @Enumerated(EnumType.STRING)
    @Column(name = "stage_type", nullable = false) // 컬럼명 명시
    private LifeStageType stageType;

    private String ageRange;

    private Integer ageMin;
    private Integer ageMax;

    private String headline;

    @Column(columnDefinition = "TEXT")
    private String detail;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "json")
    private List<ChecklistItem> checklist;

    @Column(columnDefinition = "TEXT")
    private String stageSummary;

    @Getter
    @NoArgsConstructor
    public static class ChecklistItem {
        private String category;
        private String description;
    }
}
