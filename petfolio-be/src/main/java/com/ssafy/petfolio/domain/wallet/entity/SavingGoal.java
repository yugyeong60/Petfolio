package com.ssafy.petfolio.domain.wallet.entity;

import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "saving_goals")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class SavingGoal extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id", nullable = false)
    private UserGroup userGroup;

    // 포켓과 1:1 매핑 조건 처리
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pocket_id", nullable = false, unique = true)
    private Pocket pocket;

    @Column(length = 64, nullable = false)
    private String title;

    @Column(name = "target_amount", nullable = false)
    private Long targetAmount;

    @Column(name = "is_achieved", nullable = false)
    private Boolean isAchieved;
}