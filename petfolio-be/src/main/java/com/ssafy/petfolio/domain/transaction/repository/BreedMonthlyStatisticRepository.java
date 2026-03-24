package com.ssafy.petfolio.domain.transaction.repository;

import com.ssafy.petfolio.domain.pet.entity.Species;
import com.ssafy.petfolio.domain.transaction.entity.BreedMonthlyStatistic;
import com.ssafy.petfolio.domain.transaction.general.StatProjection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface BreedMonthlyStatisticRepository extends JpaRepository<BreedMonthlyStatistic, Integer> {
        Optional<BreedMonthlyStatistic> findByYearMonthAndBreedId(String yearMonth, Integer breedId);

    // 1. 특정 '품종(말티즈)' 전체 통계 단건 조회
    @Query("SELECT b.averageAmount AS averageAmount, b.standardDeviation AS standardDeviation " +
            "FROM BreedMonthlyStatistic b " +
            "WHERE b.yearMonth = :yearMonth AND b.breedId = :breedId")
    Optional<StatProjection> findTotalStatByBreedId(
            @Param("yearMonth") String yearMonth,
            @Param("breedId") Integer breedId);

    // 2. 대분류 '종(강아지)' 전체 통계 평균 조회
    @Query("SELECT CAST(COALESCE(AVG(b.averageAmount), 0) AS long) AS averageAmount, " +
            "CAST(COALESCE(AVG(b.standardDeviation), 0) AS long) AS standardDeviation " +
            "FROM BreedMonthlyStatistic b " +
            "WHERE b.yearMonth = :yearMonth AND b.species = :species")
    Optional<StatProjection> findTotalStatBySpecies(
            @Param("yearMonth") String yearMonth,
            @Param("species") Species species);

}
