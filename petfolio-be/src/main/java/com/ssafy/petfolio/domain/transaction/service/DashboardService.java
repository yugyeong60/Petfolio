package com.ssafy.petfolio.domain.transaction.service;

import com.ssafy.petfolio.domain.transaction.dto.response.GroupMonthlySummaryResponse;
import com.ssafy.petfolio.domain.transaction.dto.response.MemberRankResponse;
import com.ssafy.petfolio.domain.transaction.general.ExpenseRankProjection;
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

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardService {

    private final UserRepository userRepository;
    private final TransactionDetailRepository transactionDetailRepository;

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
                    proj.getUserId(),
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

        // 쿼리 병렬로 쏠 필요 없이 호출
        List<ExpenseRankProjection> catProjections = transactionDetailRepository.findCategoryExpenses(groupId, startDate, endDate);
        List<ExpenseRankProjection> petProjections = transactionDetailRepository.findPetExpenses(groupId, startDate, endDate);
        Long commonExpenseRaw = transactionDetailRepository.findCommonExpense(groupId, startDate, endDate);

        // SUM 쿼리는 결과가 없으면 null을 반환하니까 0으로 방어
        Long commonExpense = (commonExpenseRaw != null) ? commonExpenseRaw : 0L;

        List<GroupMonthlySummaryResponse.ExpenseStat> catStats = catProjections.stream()
                .map(p -> new GroupMonthlySummaryResponse.ExpenseStat(p.getUserId(), p.getName(), p.getTotalAmount())).toList();

        List<GroupMonthlySummaryResponse.ExpenseStat> petStats = petProjections.stream()
                .map(p -> new GroupMonthlySummaryResponse.ExpenseStat(p.getUserId(), p.getName(), p.getTotalAmount())).toList();

        Long totalExpense = catStats.stream().mapToLong(GroupMonthlySummaryResponse.ExpenseStat::amount).sum();
        String yearMonthStr = String.format("%04d-%02d", year, month);

        return new GroupMonthlySummaryResponse(yearMonthStr, totalExpense, catStats, petStats, commonExpense);
    }
}
