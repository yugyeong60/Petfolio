package com.ssafy.petfolio.domain.pet.entity;

import com.ssafy.petfolio.global.entity.BaseEntity; // 공통 BaseEntity 위치에 맞게 수정
import jakarta.persistence.*;
import lombok.*;

/**
 * 반려동물 기반 AI 스티커 엔티티
 */
@Entity
@Table(name = "stickers")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
public class Sticker extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // 스티커의 주인이 되는 반려동물 (N:1 관계)
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pet_id", nullable = false)
    private Pet pet;

    // 카테고리 ID
    @Column(name = "category_id", nullable = false)
    private Integer categoryId;

    // A스티커 이미지 URL
    @Column(name = "image_url", columnDefinition = "TEXT", nullable = false)
    private String imageUrl;

}