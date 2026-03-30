package com.ssafy.petfolio.domain.transaction.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import com.ssafy.petfolio.domain.pet.entity.Breed;
import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.pet.entity.Species;
import com.ssafy.petfolio.domain.pet.repository.PetRepository;
import com.ssafy.petfolio.domain.transaction.dto.response.GroupMonthlySummaryResponse;
import com.ssafy.petfolio.domain.transaction.dto.response.MemberRankResponse;
import com.ssafy.petfolio.domain.transaction.dto.response.PetPercentileResponse;
import com.ssafy.petfolio.domain.transaction.general.ExpenseRankProjection;
import com.ssafy.petfolio.domain.transaction.general.StatProjection;
import com.ssafy.petfolio.domain.transaction.repository.BreedMonthlyStatisticRepository;
import com.ssafy.petfolio.domain.transaction.repository.TransactionDetailRepository;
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

    @Mock
    private PetRepository petRepository;

    @Mock
    private BreedMonthlyStatisticRepository statisticRepository;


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
        when(rank1.getId()).thenReturn(2);
        when(rank1.getName()).thenReturn("김싸피");
        when(rank1.getNickname()).thenReturn("싸피짱");
        when(rank1.getProfileImageUrl()).thenReturn("img1.png");
        when(rank1.getTotalAmount()).thenReturn(100000L); // 1등 (10만 원)

        ExpenseRankProjection rank2 = mock(ExpenseRankProjection.class);
        when(rank2.getId()).thenReturn(userId);
        when(rank2.getName()).thenReturn("이싸피");
        when(rank2.getNickname()).thenReturn("싸피왕");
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
        when(catProj.getId()).thenReturn(10);
        when(catProj.getName()).thenReturn("사료/간식");
        when(catProj.getTotalAmount()).thenReturn(80000L);

        when(transactionDetailRepository.findCategoryExpenses(eq(groupId), any(), any()))
                .thenReturn(List.of(catProj));

        // 2. 펫 통계 모킹
        ExpenseRankProjection petProj = mock(ExpenseRankProjection.class);
        when(petProj.getId()).thenReturn(100);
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

    @Test
    @DisplayName("펫의 총 지출과 대분류/소분류 평균을 가져와 Z-Score를 계산한다.")
    void getPetCompareStats_Success() {
        // given
        Integer userId = 100;
        Integer petId = 1000;

        // 1. 유저, 펫, 품종 세팅
        UserGroup group = UserGroup.builder().build();
        ReflectionTestUtils.setField(group, "id", 1);

        User user = User.builder().build();
        ReflectionTestUtils.setField(user, "id", userId);
        ReflectionTestUtils.setField(user, "userGroup", group);

        Breed breed = Breed.builder().build();
        ReflectionTestUtils.setField(breed, "id", 10);
        ReflectionTestUtils.setField(breed, "species", Species.DOG);
        ReflectionTestUtils.setField(breed, "name", "말티즈");

        Pet pet = Pet.builder().build();
        ReflectionTestUtils.setField(pet, "id", petId);
        ReflectionTestUtils.setField(pet, "name", "구름이");
        ReflectionTestUtils.setField(pet, "userGroup", group); // 권한 통과
        ReflectionTestUtils.setField(pet, "breed", breed);

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));
        when(petRepository.findById(petId)).thenReturn(Optional.of(pet));

        // 2. 구름이 이번 달 총 지출 (150,000원)
        when(transactionDetailRepository.findTotalExpenseByPetId(eq(petId), any(LocalDateTime.class), any(LocalDateTime.class)))
                .thenReturn(150000L);

        // 3. 종(강아지 전체) 통계 모킹: 평균 10만, 표준편차 2.5만
        StatProjection speciesStat = mock(StatProjection.class);
        when(speciesStat.getAverageAmount()).thenReturn(100000L);
        when(speciesStat.getStandardDeviation()).thenReturn(25000L);
        when(statisticRepository.findTotalStatBySpecies(anyString(), eq(Species.DOG)))
                .thenReturn(Optional.of(speciesStat));

        // 4. 품종(말티즈 전체) 통계 모킹: 평균 12만, 표준편차 3만
        StatProjection breedStat = mock(StatProjection.class);
        when(breedStat.getAverageAmount()).thenReturn(120000L);
        when(breedStat.getStandardDeviation()).thenReturn(30000L);
        when(statisticRepository.findTotalStatByBreedId(anyString(), eq(10)))
                .thenReturn(Optional.of(breedStat));

        // when
        PetPercentileResponse response = dashboardService.getPetCompareStats(userId, 2026, 3, petId);

        // then
        assertThat(response.petName()).isEqualTo("구름이");
        assertThat(response.myTotalAmount()).isEqualTo(150000L);

        // 💡 강아지 전체 Z-Score 검증: (150,000 - 100,000) / 25,000 = 2.0
        assertThat(response.speciesName()).isEqualTo("DOG");
        assertThat(response.speciesZScore()).isEqualTo(2.0);

        // 💡 말티즈 전체 Z-Score 검증: (150,000 - 120,000) / 30,000 = 1.0
        assertThat(response.breedName()).isEqualTo("말티즈");
        assertThat(response.breedZScore()).isEqualTo(1.0);
    }
}
