package com.ssafy.petfolio.domain.transaction.service;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

import java.util.List;
import java.util.Optional;

import com.ssafy.petfolio.domain.pet.entity.Species;
import com.ssafy.petfolio.domain.transaction.entity.BreedMonthlyStatistic;
import com.ssafy.petfolio.domain.transaction.general.BatchStatProjection;
import com.ssafy.petfolio.domain.transaction.repository.BreedMonthlyStatisticRepository;
import com.ssafy.petfolio.domain.transaction.repository.TransactionDetailRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class StatisticBatchServiceTest {

    @InjectMocks
    private StatisticBatchService statisticBatchService;

    @Mock
    private TransactionDetailRepository transactionDetailRepository;

    @Mock
    private BreedMonthlyStatisticRepository statisticRepository;

    @Test
    @DisplayName("배치 실행 시 기존 데이터는 업데이트하고, 없는 데이터는 새로 저장한다.")
    void updateCurrentMonthBreedStatistics_Success() {
        // given
        // 1. 통계 쿼리 결과 모킹 (새로 추가할 말티즈)
        BatchStatProjection newBreedStat = mock(BatchStatProjection.class);
        when(newBreedStat.getSpecies()).thenReturn(Species.DOG);
        when(newBreedStat.getBreedId()).thenReturn(1);
        when(newBreedStat.getAverageAmount()).thenReturn(50000L);
        when(newBreedStat.getStandardDeviation()).thenReturn(10000L);

        // 2. 통계 쿼리 결과 모킹 (이미 DB에 있는 푸들)
        BatchStatProjection existingBreedStat = mock(BatchStatProjection.class);
        when(existingBreedStat.getBreedId()).thenReturn(2);
        when(existingBreedStat.getAverageAmount()).thenReturn(60000L);
        when(existingBreedStat.getStandardDeviation()).thenReturn(15000L);

        when(transactionDetailRepository.calculateBreedMonthlyAverage(any(), any()))
                .thenReturn(List.of(newBreedStat, existingBreedStat));

        // 3. 기존 통계 엔티티 모킹 (푸들은 DB에 존재함)
        BreedMonthlyStatistic existingEntity = mock(BreedMonthlyStatistic.class);

        when(statisticRepository.findByYearMonthAndBreedId(anyString(), eq(1)))
                .thenReturn(Optional.empty()); // 말티즈는 없음 -> Save 타야 함
        when(statisticRepository.findByYearMonthAndBreedId(anyString(), eq(2)))
                .thenReturn(Optional.of(existingEntity)); // 푸들은 있음 -> Update 타야 함

        // when
        statisticBatchService.updateCurrentMonthBreedStatistics();

        // then
        // 말티즈(1)는 새로 save()가 호출되었는가?
        verify(statisticRepository, times(1)).save(any(BreedMonthlyStatistic.class));

        // 푸들(2)은 기존 엔티티의 updateStats()가 호출되었는가?
        verify(existingEntity, times(1)).updateStats(60000L, 15000L);
    }
}
