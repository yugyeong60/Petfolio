package com.ssafy.petfolio.domain.user.entity;

import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "`groups`") // SQL 예약어 충돌 방지
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class UserGroup extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "invite_code", length = 64, nullable = false, unique = true)
    private String inviteCode; // UNIQUE 제약조건 적용

    @Column(length = 64)
    private String name;

    @Builder
    private UserGroup(String inviteCode, String name) {
        this.inviteCode = inviteCode;
        this.name = name;
    }

    public void updateInviteCode(String inviteCode) {
        this.inviteCode = inviteCode;
    }
}
