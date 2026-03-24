package com.ssafy.petfolio.domain.transaction.service;

import com.ssafy.petfolio.domain.transaction.entity.BreedMonthlyStatistic;
import com.ssafy.petfolio.domain.transaction.general.BatchStatProjection;
import com.ssafy.petfolio.domain.transaction.repository.BreedMonthlyStatisticRepository;
import com.ssafy.petfolio.domain.transaction.repository.TransactionDetailRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class StatisticBatchService {

    private final TransactionDetailRepository transactionDetailRepository;
    private final BreedMonthlyStatisticRepository statisticRepository;

    @Scheduled(cron = "0 0 3 * * *")
    @Transactional
    public void updateCurrentMonthBreedStatistics() {
        log.info("📊 견종별 월간 통계(총액 기준) 집계 배치를 시작합니다...");

        LocalDateTime now = LocalDateTime.now();
        int year = now.getYear();
        int month = now.getMonthValue();
        String yearMonth = String.format("%04d-%02d", year, month);

        LocalDateTime startDate = LocalDateTime.of(year, month, 1, 0, 0);
        LocalDateTime endDate = startDate.plusMonths(1);

        // 1. 카테고리 없는 새로운 쿼리 호출
        List<BatchStatProjection> stats = transactionDetailRepository.calculateBreedMonthlyAverage(startDate, endDate);

        // 2. 통계 테이블 갱신
        for (BatchStatProjection stat : stats) {
            // 🚨 카테고리 아이디 빼고 년월이랑 품종 ID로만 조회! (레포지토리 메서드명도 꼭 바꿔라!)
            Optional<BreedMonthlyStatistic> existingStat =
                    statisticRepository.findByYearMonthAndBreedId(yearMonth, stat.getBreedId());

            if (existingStat.isPresent()) {
                // 평균과 표준편차 둘 다 덮어쓰기
                existingStat.get().updateStats(stat.getAverageAmount(), stat.getStandardDeviation());
            } else {
                statisticRepository.save(BreedMonthlyStatistic.builder()
                        .yearMonth(yearMonth)
                        .species(stat.getSpecies())
                        .breedId(stat.getBreedId())
                        .averageAmount(stat.getAverageAmount())
                        .standardDeviation(stat.getStandardDeviation())
                        .build());
            }
        }
        log.info("✅ 통계 집계 완료! 총 {} 건의 품종 데이터가 갱신되었습니다.", stats.size());
    }
}
