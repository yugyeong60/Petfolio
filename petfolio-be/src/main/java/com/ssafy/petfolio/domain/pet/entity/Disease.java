package com.ssafy.petfolio.domain.pet.entity;

import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "disease")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Disease extends BaseEntity {

    @Id
    @Column(name = "code", length = 64, nullable = false)
    private String code;

    @Column(length = 64, nullable = false)
    private String name;
}