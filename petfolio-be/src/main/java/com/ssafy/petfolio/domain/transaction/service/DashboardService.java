package com.ssafy.petfolio.domain.transaction.service;

import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.pet.repository.PetRepository;
import com.ssafy.petfolio.domain.transaction.dto.response.*;
import com.ssafy.petfolio.domain.transaction.general.EmptyStatProjection;
import com.ssafy.petfolio.domain.transaction.general.ExpenseRankProjection;
import com.ssafy.petfolio.domain.transaction.general.PetCategoryExpenseProjection;
import com.ssafy.petfolio.domain.transaction.general.StatProjection;
import com.ssafy.petfolio.domain.transaction.repository.BreedMonthlyStatisticRepository;
import com.ssafy.petfolio.domain.transaction.repository.TransactionDetailRepository;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final UserRepository userRepository;
    private final TransactionDetailRepository transactionDetailRepository;
    private final PetRepository petRepository;
    private final BreedMonthlyStatisticRepository statisticRepository;

    // 1. 이번 달 그룹원 랭킹 조회
    public List<MemberRankResponse> getMemberRankings(Integer userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));
        Integer groupId = user.getUserGroup().getId();

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime startDate = LocalDateTime.of(now.getYear(), now.getMonth(), 1, 0, 0);
        LocalDateTime endDate = startDate.plusMonths(1);

        List<ExpenseRankProjection> projections = transactionDetailRepository.findMemberRankings(groupId, startDate, endDate);

        // 쿼리에서 이미 DESC 정렬
        List<MemberRankResponse> rankings = new ArrayList<>();
        int rank = 1;
        for (ExpenseRankProjection proj : projections) {
            rankings.add(new MemberRankResponse(
                    proj.getId(),
                    proj.getName(),
                    proj.getNickname(),
                    proj.getProfileImageUrl(),
                    proj.getTotalAmount(),
                    rank++
            ));
        }
        return rankings;
    }

    // 2. 특정 달 카테고리/펫별 통계 조회
    public GroupMonthlySummaryResponse getMonthlySummary(Integer userId, int year, int month) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));
        Integer groupId = user.getUserGroup().getId();

        LocalDateTime startDate = LocalDateTime.of(year, month, 1, 0, 0);
        LocalDateTime endDate = startDate.plusMonths(1);

        // 쿼리 호출
        List<ExpenseRankProjection> catProjections = transactionDetailRepository.findCategoryExpenses(groupId, startDate, endDate);
        List<ExpenseRankProjection> petProjections = transactionDetailRepository.findPetExpenses(groupId, startDate, endDate);
        Long commonExpenseRaw = transactionDetailRepository.findCommonExpense(groupId, startDate, endDate);

        // SUM 쿼리는 결과가 없으면 null을 반환하니까 0으로 방어
        Long commonExpense = (commonExpenseRaw != null) ? commonExpenseRaw : 0L;

        List<GroupMonthlySummaryResponse.ExpenseStat> catStats = catProjections.stream()
                .map(p -> new GroupMonthlySummaryResponse.ExpenseStat(p.getId(), p.getName(), p.getTotalAmount())).toList();

        List<GroupMonthlySummaryResponse.ExpenseStat> petStats = petProjections.stream()
                .map(p -> new GroupMonthlySummaryResponse.ExpenseStat(p.getId(), p.getName(), p.getTotalAmount())).toList();

        Long totalExpense = catStats.stream().mapToLong(GroupMonthlySummaryResponse.ExpenseStat::amount).sum();
        String yearMonthStr = String.format("%04d-%02d", year, month);

        return new GroupMonthlySummaryResponse(yearMonthStr, totalExpense, catStats, petStats, commonExpense);
    }

    public List<PetDetailExpenseResponse> getPetDetailExpenses(Integer userId, int year, int month) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));
        Integer groupId = user.getUserGroup().getId();

        LocalDateTime startDate = LocalDateTime.of(year, month, 1, 0, 0);
        LocalDateTime endDate = startDate.plusMonths(1);

        // 1. 다중 그룹핑된 평면 데이터 싹 긁어오기
        List<PetCategoryExpenseProjection> projections =
                transactionDetailRepository.findPetCategoryExpenses(groupId, startDate, endDate);

        // 2. Java Stream으로 petId 기준 그룹핑 (Map<petId, List<Projection>>)
        Map<Integer, List<PetCategoryExpenseProjection>> groupedByPet = projections.stream()
                .collect(Collectors.groupingBy(PetCategoryExpenseProjection::getPetId));

        // 3. 프론트가 렌더링하기 좋은 계층형 DTO로 최종 조립
        return groupedByPet.entrySet().stream()
                .map(entry -> {
                    List<PetCategoryExpenseProjection> petProjections = entry.getValue();

                    // 펫 기본 정보 (리스트의 첫 번째 요소에서 추출)
                    Integer petId = entry.getKey();
                    String petName = petProjections.get(0).getPetName();

                    // 펫별 총합 계산
                    Long totalAmount = petProjections.stream()
                            .mapToLong(PetCategoryExpenseProjection::getAmount).sum();

                    // 내부 카테고리 리스트 조립
                    List<PetDetailExpenseResponse.CategoryStat> categoryStats = petProjections.stream()
                            .map(p -> new PetDetailExpenseResponse.CategoryStat(p.getCategoryId(), p.getCategoryName(), p.getAmount()))
                            .toList();

                    return new PetDetailExpenseResponse(petId, petName, totalAmount, categoryStats);
                })
                .sorted((a, b) -> b.totalAmount().compareTo(a.totalAmount())) // 총액 기준 내림차순 정렬
                .toList();
    }

    public PetPercentileResponse getPetCompareStats(Integer userId, int year, int month, Integer petId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        // 1. 🛡️ 권한 검증
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.PET_NOT_FOUND));
        if (!pet.getUserGroup().getId().equals(user.getUserGroup().getId())) {
            throw new BusinessException(GlobalErrorCode.FORBIDDEN);
        }

        LocalDateTime startDate = LocalDateTime.of(year, month, 1, 0, 0);
        LocalDateTime endDate = startDate.plusMonths(1);
        String yearMonth = String.format("%04d-%02d", year, month);

        // 2. 🗄️ 내 펫의 '이번 달 총 지출액' 가져오기 (카테고리 없음!)
        Long myTotalAmount = transactionDetailRepository.findTotalExpenseByPetId(petId, startDate, endDate);
        if (myTotalAmount == null) myTotalAmount = 0L; // 결제 내역 없으면 0원

        // 3. 🗄️ 배치 테이블에서 '종(Species)' 전체 총액 평균/표준편차 가져오기
        StatProjection speciesStat = statisticRepository.findTotalStatBySpecies(yearMonth, pet.getBreed().getSpecies())
                .orElse(new EmptyStatProjection());

        // 4. 🗄️ 배치 테이블에서 '품종(Breed)' 전체 총액 평균/표준편차 가져오기
        StatProjection breedStat = statisticRepository.findTotalStatByBreedId(yearMonth, pet.getBreed().getId())
                .orElse(new EmptyStatProjection());

        // 5. Z-Score(표준점수) 계산 로직
        Double speciesZScore = calculateZScore(myTotalAmount, speciesStat.getAverageAmount(), speciesStat.getStandardDeviation());
        Double breedZScore = calculateZScore(myTotalAmount, breedStat.getAverageAmount(), breedStat.getStandardDeviation());

        // 6. DTO 리턴
        return new PetPercentileResponse(
                petId,
                pet.getName(),
                myTotalAmount,
                pet.getBreed().getSpecies().name(),
                speciesStat.getAverageAmount(),
                speciesStat.getStandardDeviation(),
                speciesZScore,
                pet.getBreed().getName(),
                breedStat.getAverageAmount(),
                breedStat.getStandardDeviation(),
                breedZScore
        );
    }

    private Double calculateZScore(Long myAmount, Long average, Long stdDev) {
        if (stdDev == null || stdDev == 0L) {
            return 0.0;
        }
        return (double) (myAmount - average) / stdDev;
    }
}
