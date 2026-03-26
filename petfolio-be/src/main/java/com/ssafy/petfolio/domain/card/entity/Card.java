package com.ssafy.petfolio.domain.card.entity;

import com.ssafy.petfolio.global.entity.BaseEntity;
import com.ssafy.petfolio.domain.user.entity.User;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "cards")
@Getter
@Builder
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Card extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "card_no", nullable = false)
    private String cardNo;

    @Column(name = "cvc", nullable = false)
    private String cvc;

    @Column(name = "card_name")
    private String cardName;

    @Column(name = "card_issuer_name")
    private String cardIssuerName; // ex) 신한카드, 롯데카드

    @Column(name = "card_unique_no")
    private String cardUniqueNo; // SSAFY 카드 식별자

    @Column(name = "card_nickname")
    private String cardNickname;

    @Column(name = "card_validity_period")
    private String cardValidityPeriod;

    @Column(name = "is_manual", nullable = false)
    @Builder.Default
    private boolean isManual = false;

}
