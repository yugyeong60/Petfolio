package com.ssafy.petfolio.domain.pet.entity;

import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "breeds", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"species", "name"})
})
@Builder
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
public class Breed extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Species species;

    @Column(length = 64, nullable = false)
    private String name;
}
