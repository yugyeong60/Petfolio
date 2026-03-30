package com.ssafy.petfolio.domain.transaction.service;

import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.transaction.dto.response.MonthlySummaryResponse;
import com.ssafy.petfolio.domain.transaction.dto.response.TransactionClassifyResponse;
import com.ssafy.petfolio.domain.transaction.entity.Category;
import com.ssafy.petfolio.domain.transaction.entity.Transaction;
import com.ssafy.petfolio.domain.transaction.entity.TransactionDetail;
import com.ssafy.petfolio.domain.transaction.entity.TransactionDetailPet;
import com.ssafy.petfolio.domain.transaction.general.DailyAmountProjection;
import com.ssafy.petfolio.domain.transaction.general.TopCategoryProjection;
import com.ssafy.petfolio.domain.transaction.repository.TransactionDetailRepository;
import com.ssafy.petfolio.domain.transaction.repository.TransactionRepository;
import com.ssafy.petfolio.domain.user.dto.response.SsafyTransactionHistoryResponse;
import com.ssafy.petfolio.domain.card.entity.Card;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.card.repository.CardRepository;
import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.SsafyApiClient;
import com.ssafy.petfolio.global.common.dto.SyncTransactionResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Pageable;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.AssertionsForClassTypes.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TransactionServiceTest {

    @InjectMocks
    private TransactionService transactionService;
    @InjectMocks
    private TransactionDetailService transactionDetailService;

    @Mock
    private UserRepository userRepository;
    @Mock
    private CardRepository cardRepository;
    @Mock
    private TransactionRepository transactionRepository;
    @Mock
    private TransactionDetailRepository transactionDetailRepository;

    @Mock
    private SsafyApiClient ssafyApiClient;

    @Test
    @DisplayName("결제 내역 동기화 - DB에 없는 새로운 내역만 정상적으로 저장된다")
    void syncTransactions_Success_OnlyNewData() {
        // given
        Integer userId = 1;
        Integer cardId = 1;

        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "userTokens", "test-user-key");
        Card mockCard = Card.builder().build();
        ReflectionTestUtils.setField(mockCard, "cardNo", "1234");
        ReflectionTestUtils.setField(mockCard, "cvc", "123");

        when(userRepository.findById(userId)).thenReturn(Optional.of(mockUser));
        when(cardRepository.findById(cardId)).thenReturn(Optional.of(mockCard));

        // SSAFY API 가짜 응답 세팅 (결제 내역 2건)
        SsafyTransactionHistoryResponse mockResponse = new SsafyTransactionHistoryResponse();
        SsafyTransactionHistoryResponse.Rec rec = new SsafyTransactionHistoryResponse.Rec();

        SsafyTransactionHistoryResponse.TransactionDto tx1 = new SsafyTransactionHistoryResponse.TransactionDto();
        ReflectionTestUtils.setField(tx1, "transactionUniqueNo", "TX-1001");
        ReflectionTestUtils.setField(tx1, "transactionBalance", "50000");
        ReflectionTestUtils.setField(tx1, "transactionDate", "20240418");
        ReflectionTestUtils.setField(tx1, "transactionTime", "130000");

        SsafyTransactionHistoryResponse.TransactionDto tx2 = new SsafyTransactionHistoryResponse.TransactionDto();
        ReflectionTestUtils.setField(tx2, "transactionUniqueNo", "TX-1002");
        ReflectionTestUtils.setField(tx2, "transactionBalance", "30000");
        ReflectionTestUtils.setField(tx2, "transactionDate", "20240418");
        ReflectionTestUtils.setField(tx2, "transactionTime", "140000");

        ReflectionTestUtils.setField(rec, "transactionList", List.of(tx1, tx2));
        ReflectionTestUtils.setField(mockResponse, "rec", rec);

        when(ssafyApiClient.getTransactionHistory(anyString(), anyString(), anyString(), anyString(), anyString()))
                .thenReturn(mockResponse);

        // 핵심: DB에는 이미 "TX-1001"이 존재한다고 가정
        when(transactionRepository.findTransactionUniqueNosByCardId(cardId))
                .thenReturn(List.of("TX-1001"));

        // when
        SyncTransactionResponse response = transactionService.syncTransactions(userId, cardId);

        // then
        // 총 2건 중 TX-1001은 걸러지고, TX-1002 1건만 저장되어야 함
        assertThat(response.syncCount()).isEqualTo(1);

        // saveAll이 1개의 데이터를 가진 리스트로 딱 한 번 호출되었는지 검증
        verify(transactionRepository, times(1))
                .saveAll(argThat(iterable -> {
                    int count = 0;
                    for (Object ignored : iterable) {
                        count++;
                    }
                    return count == 1;
                }));
    }
    
    @Test
    @DisplayName("결제 내역 동기화 - 새로 가져올 내역이 없으면 저장 로직을 타지 않는다")
    void syncTransactions_Success_NoNewData() {
        // given
        Integer userId = 1;
        Integer cardId = 1;

        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "userTokens", "test-user-key");
        Card mockCard = Card.builder().build();
        ReflectionTestUtils.setField(mockCard, "cardNo", "1234");
        ReflectionTestUtils.setField(mockCard, "cvc", "123");

        when(userRepository.findById(userId)).thenReturn(Optional.of(mockUser));
        when(cardRepository.findById(cardId)).thenReturn(Optional.of(mockCard));

        // SSAFY API가 빈 배열을 내려줬다고 가정
        SsafyTransactionHistoryResponse mockResponse = new SsafyTransactionHistoryResponse();
        SsafyTransactionHistoryResponse.Rec rec = new SsafyTransactionHistoryResponse.Rec();
        ReflectionTestUtils.setField(rec, "transactionList", List.of());
        ReflectionTestUtils.setField(mockResponse, "rec", rec);

        when(ssafyApiClient.getTransactionHistory(anyString(), anyString(), anyString(), anyString(), anyString()))
                .thenReturn(mockResponse);

        // when
        SyncTransactionResponse response = transactionService.syncTransactions(userId, cardId);

        // then
        assertThat(response.syncCount()).isEqualTo(0);
        verify(transactionRepository, never()).saveAll(any());
    }

    @Test
    @DisplayName("거래 분류 조회 - 원본 결제 내역이 없으면 예외가 발생한다")
    void getClassifyTransaction_Fail_TransactionNotFound() {
        // given
        Long transactionId = 1L;
        Integer userId = 1;
        when(transactionRepository.findById(transactionId)).thenReturn(Optional.empty());

        // when & then
        assertThatThrownBy(() -> transactionDetailService.getClassifyTransaction(transactionId, userId))
                .isInstanceOf(BusinessException.class)
                .extracting("errorCode")
                .isEqualTo(GlobalErrorCode.NOT_FOUND);

        verify(transactionRepository, times(1)).findById(transactionId);
        verify(transactionDetailRepository, never()).findByTransactionIdWithAllRelations(any());
    }
    @Test
    @DisplayName("거래 분류 조회 - 상세 내역이 있으면 DTO로 정상 변환된다")
    void getClassifyTransaction_Success() {
        // given
        Long transactionId = 1L;
        Integer userId = 1;

        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "id", userId);
        Card mockCard = Card.builder().build();
        ReflectionTestUtils.setField(mockCard, "user", mockUser);
        Transaction mockTransaction = Transaction.builder().build();
        ReflectionTestUtils.setField(mockTransaction, "id", transactionId);
        ReflectionTestUtils.setField(mockTransaction, "card", mockCard);

        when(transactionRepository.findById(transactionId)).thenReturn(Optional.of(mockTransaction));

        Category category = Category.builder().build();
        ReflectionTestUtils.setField(category, "id", 10);
        ReflectionTestUtils.setField(category, "name", "병원비");

        Pet pet = Pet.builder().build();
        ReflectionTestUtils.setField(pet, "id", 100);
        ReflectionTestUtils.setField(pet, "name", "초코");

        TransactionDetailPet detailPet = TransactionDetailPet.builder().build();
        ReflectionTestUtils.setField(detailPet, "pet", pet);
        ReflectionTestUtils.setField(detailPet, "allocatedAmount", 3000L);

        TransactionDetail detail = TransactionDetail.builder().build();
        ReflectionTestUtils.setField(detail, "category", category);
        ReflectionTestUtils.setField(detail, "amount", 3000L);
        ReflectionTestUtils.setField(detail, "memo", "예방접종");
        ReflectionTestUtils.setField(detail, "detailPets", List.of(detailPet));

        when(transactionDetailRepository.findByTransactionIdWithAllRelations(transactionId))
                .thenReturn(List.of(detail));

        // when
        TransactionClassifyResponse response = transactionDetailService.getClassifyTransaction(transactionId, userId);

        // then
        assertThat(response).isNotNull();
        assertThat(response.transactionId()).isEqualTo(transactionId);
        assertThat(response.classifications()).hasSize(1);

        TransactionClassifyResponse.ClassificationDetailResponse detailResponse = response.classifications().get(0);
        assertThat(detailResponse.categoryId()).isEqualTo(10);
        assertThat(detailResponse.categoryName()).isEqualTo("병원비");
        assertThat(detailResponse.amount()).isEqualTo(3000);
        assertThat(detailResponse.memo()).isEqualTo("예방접종");
        assertThat(detailResponse.petAllocations()).hasSize(1);

        TransactionClassifyResponse.PetAllocationResponse petResponse = detailResponse.petAllocations().get(0);
        assertThat(petResponse.petId()).isEqualTo(100);
        assertThat(petResponse.petName()).isEqualTo("초코");
        assertThat(petResponse.allocatedAmount()).isEqualTo(3000);

        // 검증(verify) findById로 수정!
        verify(transactionRepository, times(1)).findById(transactionId);
        verify(transactionDetailRepository, times(1)).findByTransactionIdWithAllRelations(transactionId);
    }

    @Test
    @DisplayName("거래 분류 조회 - 상세 내역이 없으면 빈 리스트를 반환한다")
    void getClassifyTransaction_Success_EmptyDetails() {
        // given
        Long transactionId = 1L;
        Integer userId = 1;

        // 권한 검증용 객체 조립 (거래 조회 시에도 권한 체크는 동일하게 필요하므로)
        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "id", userId);
        Card mockCard = Card.builder().build();
        ReflectionTestUtils.setField(mockCard, "user", mockUser);
        Transaction mockTransaction = Transaction.builder().build();
        ReflectionTestUtils.setField(mockTransaction, "id", transactionId);
        ReflectionTestUtils.setField(mockTransaction, "card", mockCard);

        // existsById가 아니라 findById 모킹으로 변경
        when(transactionRepository.findById(transactionId)).thenReturn(Optional.of(mockTransaction));
        when(transactionDetailRepository.findByTransactionIdWithAllRelations(transactionId))
                .thenReturn(List.of());

        // when
        TransactionClassifyResponse response = transactionDetailService.getClassifyTransaction(transactionId, userId);

        // then
        assertThat(response).isNotNull();
        assertThat(response.transactionId()).isEqualTo(transactionId);
        assertThat(response.classifications()).isEmpty();

        verify(transactionRepository, times(1)).findById(transactionId);
        verify(transactionDetailRepository, times(1)).findByTransactionIdWithAllRelations(transactionId);
    }
    @Test
    @DisplayName("이번 달과 저번 달의 지출 내역을 바탕으로 누적합 그래프 데이터와 최다 소비 카테고리를 정확히 계산한다.")
    void getMonthlySummary_Success() {
        // given
        Integer userId = 1;
        Integer groupId = 100;
        int year = 2026;
        int month = 3;

        // 1. 유저 및 그룹 세팅
        UserGroup group = UserGroup.builder().build();
        ReflectionTestUtils.setField(group, "id", groupId);

        User user = User.builder().build();
        ReflectionTestUtils.setField(user, "id", userId);
        ReflectionTestUtils.setField(user, "userGroup", group);

        when(userRepository.findById(userId)).thenReturn(Optional.of(user));

        LocalDateTime currentStart = LocalDateTime.of(year, month, 1, 0, 0);
        LocalDateTime currentEnd = currentStart.plusMonths(1);
        LocalDateTime lastStart = currentStart.minusMonths(1);

        // 2. 이번 달 일별 지출 모킹 (1일에 1만원, 5일에 2만원 썼다고 가정!)
        DailyAmountProjection currentDay1 = mock(DailyAmountProjection.class);
        when(currentDay1.getTxDate()).thenReturn(currentStart.withDayOfMonth(1));
        when(currentDay1.getAmount()).thenReturn(10000L);

        DailyAmountProjection currentDay5 = mock(DailyAmountProjection.class);
        when(currentDay5.getTxDate()).thenReturn(currentStart.withDayOfMonth(5));
        when(currentDay5.getAmount()).thenReturn(20000L);

        when(transactionDetailRepository.findMonthlyAmounts(eq(groupId), eq(currentStart), eq(currentEnd)))
                .thenReturn(List.of(currentDay1, currentDay5));

        // 3. 저번 달 일별 지출 모킹 (데이터가 없다고 가정해도 됨, 빈 리스트 리턴)
        when(transactionDetailRepository.findMonthlyAmounts(eq(groupId), eq(lastStart), eq(currentStart)))
                .thenReturn(List.of());

        // 4. 최다 소비 카테고리 모킹
        TopCategoryProjection topCategory = mock(TopCategoryProjection.class);
        when(topCategory.getCategoryId()).thenReturn(5);
        when(topCategory.getCategoryName()).thenReturn("여행·숙박");
        when(topCategory.getTotalAmount()).thenReturn(30000L);

        when(transactionDetailRepository.findTopCategory(eq(groupId), eq(currentStart), eq(currentEnd), any(Pageable.class)))
                .thenReturn(List.of(topCategory));

        // when
        MonthlySummaryResponse response = transactionDetailService.getMonthlySummary(userId, year, month);

        // then
        // 기본 정보 검증
        assertThat(response.yearMonth()).isEqualTo("2026-03");
        assertThat(response.topCategory().categoryName()).isEqualTo("여행·숙박");

        // 누적합 로직 검증 (배열 인덱스는 0부터 시작하므로 인덱스 0 = 1일)
        List<MonthlySummaryResponse.DailyCumulativeStat> currentTrend = response.currentMonthTrend();

        // 3월은 31일까지 있으므로 배열 크기는 31이어야 함
        assertThat(currentTrend).hasSize(31);

        // 1일: 10,000원 썼으니 누적 10,000원
        assertThat(currentTrend.get(0).cumulativeAmount()).isEqualTo(10000L);

        // 4일: 지출이 없었으니 이전 값 그대로 누적 10,000원 유지!
        assertThat(currentTrend.get(3).cumulativeAmount()).isEqualTo(10000L);

        // 5일: 20,000원을 추가로 썼으니 누적 30,000원!
        assertThat(currentTrend.get(4).cumulativeAmount()).isEqualTo(30000L);

        // 31일(마지막 날): 끝까지 30,000원 유지
        assertThat(currentTrend.get(30).cumulativeAmount()).isEqualTo(30000L);
    }
}
