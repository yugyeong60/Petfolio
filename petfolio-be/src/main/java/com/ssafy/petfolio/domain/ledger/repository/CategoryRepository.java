package com.ssafy.petfolio.domain.ledger.repository;

import com.ssafy.petfolio.domain.ledger.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository extends JpaRepository<Category, Integer> {
}
