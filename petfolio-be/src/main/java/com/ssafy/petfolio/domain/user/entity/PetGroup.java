package com.ssafy.petfolio.domain.user.entity;

import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "`groups`") // SQL 예약어 충돌 방지
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED) // 기본 생성자는 PROTECTED가 국룰이야.
public class PetGroup extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id; // 네가 요청한 대로 INT 타입 최적화

    @Column(name = "invite_code", length = 64, nullable = false, unique = true)
    private String inviteCode; // UNIQUE 제약조건 적용

    @Column(length = 64)
    private String name;

}