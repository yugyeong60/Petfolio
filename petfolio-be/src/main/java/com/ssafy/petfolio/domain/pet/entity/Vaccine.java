package com.ssafy.petfolio.domain.pet.entity;

import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "vaccines")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Vaccine extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Species species;

    @Column(length = 64, nullable = false)
    private String name;

    @Column(name = "total_rounds", nullable = false)
    private Integer totalRounds;
}