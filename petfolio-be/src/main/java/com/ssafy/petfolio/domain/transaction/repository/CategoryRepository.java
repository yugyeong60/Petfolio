package com.ssafy.petfolio.domain.transaction.repository;

import com.ssafy.petfolio.domain.transaction.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository extends JpaRepository<Category, Integer> {
}
