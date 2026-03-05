package com.ssafy.petfolio.domain.wallet.repository;

import com.ssafy.petfolio.domain.wallet.entity.SavingGoal;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SavingGoalRepository extends JpaRepository<SavingGoal, Integer> {
}
