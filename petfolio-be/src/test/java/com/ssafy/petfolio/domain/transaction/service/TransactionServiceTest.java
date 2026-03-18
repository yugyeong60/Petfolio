package com.ssafy.petfolio.domain.transaction.service;

import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.transaction.dto.response.TransactionClassifyResponse;
import com.ssafy.petfolio.domain.transaction.entity.Category;
import com.ssafy.petfolio.domain.transaction.entity.Transaction;
import com.ssafy.petfolio.domain.transaction.entity.TransactionDetail;
import com.ssafy.petfolio.domain.transaction.entity.TransactionDetailPet;
import com.ssafy.petfolio.domain.transaction.repository.TransactionDetailRepository;
import com.ssafy.petfolio.domain.transaction.repository.TransactionRepository;
import com.ssafy.petfolio.domain.user.dto.response.SsafyTransactionHistoryResponse;
import com.ssafy.petfolio.domain.user.entity.Card;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.repository.CardRepository;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.SsafyApiClient;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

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
        int syncedCount = transactionService.syncTransactions(userId, cardId);

        // then
        // 총 2건 중 TX-1001은 걸러지고, TX-1002 1건만 저장되어야 함
        assertThat(syncedCount).isEqualTo(1);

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
        int syncedCount = transactionService.syncTransactions(userId, cardId);

        // then
        assertThat(syncedCount).isEqualTo(0);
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

        // 💡 1. 여기서도 권한 검증용 객체 조립!
        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "id", userId);
        Card mockCard = Card.builder().build();
        ReflectionTestUtils.setField(mockCard, "user", mockUser);
        Transaction mockTransaction = Transaction.builder().build();
        ReflectionTestUtils.setField(mockTransaction, "id", transactionId);
        ReflectionTestUtils.setField(mockTransaction, "card", mockCard);

        // 💡 2. existsById 지우고 findById로 모킹!
        when(transactionRepository.findById(transactionId)).thenReturn(Optional.of(mockTransaction));

        // (기존 카테고리, 펫, 상세내역 조립 로직은 그대로 둠)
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
        // (기존 검증 로직 그대로)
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

        // 💡 3. 검증(verify) findById로 수정!
        verify(transactionRepository, times(1)).findById(transactionId);
        verify(transactionDetailRepository, times(1)).findByTransactionIdWithAllRelations(transactionId);
    }

    @Test
    @DisplayName("거래 분류 조회 - 상세 내역이 없으면 빈 리스트를 반환한다")
    void getClassifyTransaction_Success_EmptyDetails() {
        // given
        Long transactionId = 1L;
        Integer userId = 1;

        // 💡 1. 소유권 검증 프리패스를 위한 가짜 객체 조립 (User -> Card -> Transaction)
        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "id", userId);
        Card mockCard = Card.builder().build();
        ReflectionTestUtils.setField(mockCard, "user", mockUser);
        Transaction mockTransaction = Transaction.builder().build();
        ReflectionTestUtils.setField(mockTransaction, "id", transactionId);
        ReflectionTestUtils.setField(mockTransaction, "card", mockCard);

        // 💡 2. existsById가 아니라 findById 모킹으로 변경!
        when(transactionRepository.findById(transactionId)).thenReturn(Optional.of(mockTransaction));
        when(transactionDetailRepository.findByTransactionIdWithAllRelations(transactionId))
                .thenReturn(List.of());

        // when
        TransactionClassifyResponse response = transactionDetailService.getClassifyTransaction(transactionId, userId);

        // then
        assertThat(response).isNotNull();
        assertThat(response.transactionId()).isEqualTo(transactionId);
        assertThat(response.classifications()).isEmpty();

        // 💡 3. 검증(verify)도 findById로 수정!
        verify(transactionRepository, times(1)).findById(transactionId);
        verify(transactionDetailRepository, times(1)).findByTransactionIdWithAllRelations(transactionId);
    }
}