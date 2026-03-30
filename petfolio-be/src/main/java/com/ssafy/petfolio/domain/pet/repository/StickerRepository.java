package com.ssafy.petfolio.domain.pet.repository;

import com.ssafy.petfolio.domain.pet.entity.Sticker;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface StickerRepository extends JpaRepository<Sticker, Integer> {
    List<Sticker> findByPetIdInAndCategoryIdIn(Collection<Integer> petIds, Collection<Integer> categoryIds);
    List<Sticker> findByPetId(Integer petId);
    void deleteByPetId(Integer petId);
}
