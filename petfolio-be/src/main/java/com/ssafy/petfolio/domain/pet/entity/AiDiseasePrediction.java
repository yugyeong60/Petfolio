package com.ssafy.petfolio.domain.pet.entity;

import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Table(name = "ai_disease_predictions")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class AiDiseasePrediction extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pet_id", nullable = false)
    private Pet pet;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "disease_code", nullable = false)
    private Disease disease;

    @Column(name = "target_age")
    private Integer targetAge;

    @Column(precision = 5, scale = 2, nullable = false)
    private BigDecimal probability;

    @Column(name = "estimated_cost", nullable = false)
    private Integer estimatedCost;
}