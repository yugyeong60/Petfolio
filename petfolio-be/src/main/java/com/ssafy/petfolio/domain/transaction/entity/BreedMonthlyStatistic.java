package com.ssafy.petfolio.domain.transaction.entity;

import com.ssafy.petfolio.domain.pet.entity.Species;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "breed_monthly_statistics",
        uniqueConstraints = {
                @UniqueConstraint(name = "uk_breed_stat", columnNames = {"year_month", "breed_id"})
        })
@Getter
@Builder
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class BreedMonthlyStatistic {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "year_month", length = 7, nullable = false)
    private String yearMonth; // 예: "2026-03"

    @Column(name = "species", length = 10, nullable = false)
    @Enumerated(EnumType.STRING)
    private Species species; // DOG, CAT

    @Column(name = "breed_id", nullable = false)
    private Integer breedId;

    @Column(name = "average_amount", nullable = false)
    private Long averageAmount;

    // 💡 정규분포를 위한 핵심 데이터!
    @Column(name = "standard_deviation", nullable = false)
    private Long standardDeviation;

    // 💡 업데이트 메서드도 두 개 다 받도록 수정
    public void updateStats(Long averageAmount, Long standardDeviation) {
        this.averageAmount = averageAmount;
        this.standardDeviation = standardDeviation;
    }
}
