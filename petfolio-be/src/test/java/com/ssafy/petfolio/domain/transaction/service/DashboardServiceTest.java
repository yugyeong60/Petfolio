package com.ssafy.petfolio.domain.transaction.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import com.ssafy.petfolio.domain.transaction.dto.response.GroupMonthlySummaryResponse;
import com.ssafy.petfolio.domain.transaction.dto.response.MemberRankResponse;
import com.ssafy.petfolio.domain.transaction.general.ExpenseRankProjection;
import com.ssafy.petfolio.domain.transaction.repository.TransactionDetailRepository;
import com.ssafy.petfolio.domain.transaction.service.DashboardService;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

@ExtendWith(MockitoExtension.class)
class DashboardServiceTest {

    @InjectMocks
    private DashboardService dashboardService;

    @Mock
    private UserRepository userRepository;

    @Mock
    private TransactionDetailRepository transactionDetailRepository;

    @Test
    @DisplayName("이번 달 그룹원 랭킹을 금액 내림차순으로 정확히 조회한다")
    void getMemberRankings_Success() {
        // given
        Integer userId = 1;
        Integer groupId = 100;

        // 1. 유저 & 그룹 세팅
        UserGroup mockGroup = UserGroup.builder().build();
        ReflectionTestUtils.setField(mockGroup, "id", groupId);
        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "id", userId);
        ReflectionTestUtils.setField(mockUser, "userGroup", mockGroup);

        when(userRepository.findById(userId)).thenReturn(Optional.of(mockUser));

        // 2. Projection 인터페이스 모킹 (가짜 구현체 만들기)
        ExpenseRankProjection rank1 = mock(ExpenseRankProjection.class);
        when(rank1.getUserId()).thenReturn(2);
        when(rank1.getName()).thenReturn("김싸피");
        when(rank1.getNickname()).thenReturn("싸피짱");
        when(rank1.getProfileImageUrl()).thenReturn("img1.png");
        when(rank1.getTotalAmount()).thenReturn(100000L); // 1등 (10만 원)

        ExpenseRankProjection rank2 = mock(ExpenseRankProjection.class);
        when(rank2.getUserId()).thenReturn(userId);
        when(rank2.getName()).thenReturn("정승호");
        when(rank2.getNickname()).thenReturn("승호");
        when(rank2.getProfileImageUrl()).thenReturn("img2.png");
        when(rank2.getTotalAmount()).thenReturn(50000L); // 2등 (5만 원)

        when(transactionDetailRepository.findMemberRankings(eq(groupId), any(LocalDateTime.class), any(LocalDateTime.class)))
                .thenReturn(List.of(rank1, rank2)); // DB에서 내림차순으로 왔다고 가정

        // when
        List<MemberRankResponse> response = dashboardService.getMemberRankings(userId);

        // then
        assertThat(response).hasSize(2);

        // 1등 검증
        assertThat(response.get(0).rank()).isEqualTo(1);
        assertThat(response.get(0).name()).isEqualTo("김싸피");
        assertThat(response.get(0).totalAmount()).isEqualTo(100000L);

        // 2등 검증
        assertThat(response.get(1).rank()).isEqualTo(2);
        assertThat(response.get(1).name()).isEqualTo("이싸피");
        assertThat(response.get(1).totalAmount()).isEqualTo(50000L);
    }

    @Test
    @DisplayName("특정 달의 카테고리별, 펫별 지출 및 공통 지출 통계를 정확히 조립한다")
    void getMonthlySummary_Success() {
        // given
        Integer userId = 1;
        Integer groupId = 100;
        int year = 2026;
        int month = 3;

        UserGroup mockGroup = UserGroup.builder().build();
        ReflectionTestUtils.setField(mockGroup, "id", groupId);
        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "id", userId);
        ReflectionTestUtils.setField(mockUser, "userGroup", mockGroup);

        when(userRepository.findById(userId)).thenReturn(Optional.of(mockUser));

        // 1. 카테고리 통계 모킹
        ExpenseRankProjection catProj = mock(ExpenseRankProjection.class);
        when(catProj.getUserId()).thenReturn(10);
        when(catProj.getName()).thenReturn("사료/간식");
        when(catProj.getTotalAmount()).thenReturn(80000L);

        when(transactionDetailRepository.findCategoryExpenses(eq(groupId), any(), any()))
                .thenReturn(List.of(catProj));

        // 2. 펫 통계 모킹
        ExpenseRankProjection petProj = mock(ExpenseRankProjection.class);
        when(petProj.getUserId()).thenReturn(100);
        when(petProj.getName()).thenReturn("구름이");
        when(petProj.getTotalAmount()).thenReturn(60000L);

        when(transactionDetailRepository.findPetExpenses(eq(groupId), any(), any()))
                .thenReturn(List.of(petProj));

        // 3. 공통 지출 모킹
        when(transactionDetailRepository.findCommonExpense(eq(groupId), any(), any()))
                .thenReturn(20000L);

        // when
        GroupMonthlySummaryResponse response = dashboardService.getMonthlySummary(userId, year, month);

        // then
        assertThat(response.yearMonth()).isEqualTo("2026-03");
        // 총 지출액 = 카테고리 총합이어야 함 (80,000원)
        assertThat(response.monthlyTotalExpense()).isEqualTo(80000L);

        assertThat(response.categoryExpenses()).hasSize(1);
        assertThat(response.categoryExpenses().get(0).name()).isEqualTo("사료/간식");
        assertThat(response.categoryExpenses().get(0).amount()).isEqualTo(80000L);

        assertThat(response.petExpenses()).hasSize(1);
        assertThat(response.petExpenses().get(0).name()).isEqualTo("구름이");
        assertThat(response.petExpenses().get(0).amount()).isEqualTo(60000L);

        assertThat(response.commonExpense()).isEqualTo(20000L); // 공통 지출 2만 원
    }
}
