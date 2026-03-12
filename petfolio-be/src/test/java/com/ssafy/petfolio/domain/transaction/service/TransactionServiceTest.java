package com.ssafy.petfolio.domain.transaction.service;

import com.ssafy.petfolio.domain.transaction.repository.TransactionRepository;
import com.ssafy.petfolio.domain.user.dto.response.SsafyTransactionHistoryResponse;
import com.ssafy.petfolio.domain.user.entity.Card;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.repository.CardRepository;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.SsafyApiClient;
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
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TransactionServiceTest {

    @InjectMocks
    private TransactionService transactionService;

    @Mock
    private UserRepository userRepository;
    @Mock
    private CardRepository cardRepository;
    @Mock
    private TransactionRepository transactionRepository;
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
}