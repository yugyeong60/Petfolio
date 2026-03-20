package com.ssafy.petfolio.domain.user.entity;

import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "users")
@Getter
@Builder
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "group_id")
    private UserGroup userGroup;

    @Column(length = 64, nullable = false)
    private String name;

    @Column(length = 64)
    private String nickname;

    @Column(length = 256, nullable = false, unique = true)
    private String email;

    @Column(length = 128)
    private String password;

    @Column(name = "user_tokens", columnDefinition = "TEXT", nullable = false)
    private String userTokens;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Provider provider;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private UserStatus status;

    @Column(name = "image_url", columnDefinition = "TEXT")
    private String imageUrl;

    public void assignGroup(UserGroup userGroup, Role role) {
        this.userGroup = userGroup;
        this.role = role;
    }

    public void leaveGroup() {
        this.userGroup = null;
        this.role = Role.GUEST;
    }

    public void changeRole(Role role) {
        this.role = role;
    }

    public void updateNickname(String nickname) {
        this.nickname = nickname;
    }

    public void updateImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public void updatePassword(String encodedPassword) {
        this.password = encodedPassword;
    }

    public void withdraw() {
        this.status = UserStatus.DELETED;
        this.userGroup = null;
        this.role = Role.GUEST;
    }
}
