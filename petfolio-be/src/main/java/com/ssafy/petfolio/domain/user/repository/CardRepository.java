package com.ssafy.petfolio.domain.user.repository;

import com.ssafy.petfolio.domain.user.entity.Card;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CardRepository extends JpaRepository<Card, Integer> {
    List<Card> findByUserId(Integer userId);
}
