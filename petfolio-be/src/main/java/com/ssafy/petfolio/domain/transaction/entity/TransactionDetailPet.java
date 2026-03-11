package com.ssafy.petfolio.domain.transaction.entity;

import com.ssafy.petfolio.global.entity.BaseEntity;
import jakarta.persistence.*;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "transaction_detail_pets")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class TransactionDetailPet extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "transaction_detail_id", nullable = false)
    private TransactionDetail transactionDetail;

    private Long allocatedAmount; // 이 펫에게 할당된 지출 금액

    @Column(name = "pet_id", nullable = false)
    private Integer petId;
}