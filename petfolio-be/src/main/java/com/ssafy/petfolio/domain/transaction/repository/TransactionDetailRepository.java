package com.ssafy.petfolio.domain.transaction.repository;

import com.ssafy.petfolio.domain.transaction.entity.TransactionDetail;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TransactionDetailRepository extends JpaRepository<TransactionDetail, Long> {
    List<TransactionDetail> findByTransactionId(Long id);
    boolean existsByTransactionId(Long id);
}
