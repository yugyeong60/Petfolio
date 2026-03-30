package com.ssafy.petfolio.domain.pet.repository;

import com.ssafy.petfolio.domain.pet.entity.PetLifeStage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface PetLifeStageRepository extends JpaRepository<PetLifeStage, Integer> {

    /**
     * 특정 품종의 나이대에 맞는 생애주기 정보를 조회
     */
    @Query("SELECT p FROM PetLifeStage p " +
        "WHERE p.breed.id = :breedId " +
        "AND :age BETWEEN p.ageMin AND p.ageMax")
    Optional<PetLifeStage> findByBreedAndAge(@Param("breedId") Integer breedId,
                                             @Param("age") Integer age);

    /**
     * 특정 품종 데이터가 없을 때 사용할 '기본(Default)' 생애주기 정보 조회
     * (breed_id가 NULL인 데이터를 기본값으로 가정)
     */
    @Query("SELECT p FROM PetLifeStage p " +
        "WHERE p.breed IS NULL " +
        "AND :age BETWEEN p.ageMin AND p.ageMax")
    Optional<PetLifeStage> findDefaultByAge(@Param("age") Integer age);

    List<PetLifeStage> findAllByBreedId(Integer breedId);
    List<PetLifeStage> findAllByBreedIsNull();
}
