package com.ssafy.petfolio.domain.ledger.entity;

import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "ledger_pets")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class LedgerPet extends BaseEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ledger_id", nullable = false)
    private Ledger ledger;

    @Column(name = "pet_id", nullable = false)
    private Integer petId;

    @Column(name = "allocated_amount", nullable = false)
    private Long allocatedAmount;
}