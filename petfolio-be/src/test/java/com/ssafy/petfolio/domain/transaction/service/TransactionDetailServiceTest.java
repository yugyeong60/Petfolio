package com.ssafy.petfolio.domain.transaction.service;

import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.pet.repository.PetRepository;
import com.ssafy.petfolio.domain.transaction.dto.request.TransactionBulkClassifyRequest;
import com.ssafy.petfolio.domain.transaction.entity.Category;
import com.ssafy.petfolio.domain.transaction.entity.Transaction;
import com.ssafy.petfolio.domain.transaction.entity.TransactionDetail;
import com.ssafy.petfolio.domain.transaction.repository.CategoryRepository;
import com.ssafy.petfolio.domain.transaction.repository.TransactionDetailPetRepository;
import com.ssafy.petfolio.domain.transaction.repository.TransactionDetailRepository;
import com.ssafy.petfolio.domain.transaction.repository.TransactionRepository;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.exception.BusinessException;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TransactionDetailServiceTest {

    @InjectMocks private TransactionDetailService transactionDetailService;

    @Mock private UserRepository userRepository;
    @Mock private TransactionRepository transactionRepository;
    @Mock private CategoryRepository categoryRepository;
    @Mock private TransactionDetailRepository transactionDetailRepository;
    @Mock private PetRepository petRepository;
    @Mock private TransactionDetailPetRepository transactionDetailPetRepository;

    @Test
    @DisplayName("벌크 결제 분류 성공 - 10만원 결제를 펫 용품 6만원, 미분류(내 간식) 4만원으로 쪼개기")
    void bulkClassifyTransaction_Success() {
        // given
        Integer userId = 1;
        Long transactionId = 100L;
        Integer petId = 5;

        // 1. 요청 DTO 세팅 (총 10만원 분류)
        // 분류 1: 뽀삐 간식 6만원 (펫 태깅 O)
        TransactionBulkClassifyRequest.PetAllocation petAlloc =
                new TransactionBulkClassifyRequest.PetAllocation(petId, 60000L);
        TransactionBulkClassifyRequest.ClassificationDetail detail1 =
                new TransactionBulkClassifyRequest.ClassificationDetail(10, 60000L, "뽀삐 간식", List.of(petAlloc));

        // 분류 2: 내 치킨 4만원 (펫 태깅 X - 미분류)
        TransactionBulkClassifyRequest.ClassificationDetail detail2 =
                new TransactionBulkClassifyRequest.ClassificationDetail(20, 40000L, "내 치킨", Collections.emptyList());

        TransactionBulkClassifyRequest request = new TransactionBulkClassifyRequest(
                List.of(detail1, detail2)
        );

        // 2. Mock 엔티티 세팅 (Builder + UserGroup 적용)
        UserGroup mockGroup = UserGroup.builder().build();
        ReflectionTestUtils.setField(mockGroup, "id", 1);

        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "userGroup", mockGroup);

        Pet mockPet = Pet.builder().build();
        ReflectionTestUtils.setField(mockPet, "userGroup", mockGroup);

        Transaction mockTx = Transaction.builder().build();
        ReflectionTestUtils.setField(mockTx, "id", transactionId);
        ReflectionTestUtils.setField(mockTx, "amount", 100000L); // 원본 영수증 10만원

        when(userRepository.findById(userId)).thenReturn(Optional.of(mockUser));
        when(transactionRepository.findById(transactionId)).thenReturn(Optional.of(mockTx));
        // 기존에 분류된 금액은 없다고 가정
        when(transactionDetailRepository.findByTransactionId(transactionId)).thenReturn(Collections.emptyList());
        when(categoryRepository.findById(anyInt())).thenReturn(Optional.of(Category.builder().build()));
        when(petRepository.findById(petId)).thenReturn(Optional.of(mockPet));

        // when
        transactionDetailService.bulkClassifyTransaction(userId, transactionId, request);

        // then
        // 2개로 쪼갰으니 Detail 저장은 2번 호출되어야 함
        verify(transactionDetailRepository, times(2)).save(any(TransactionDetail.class));
        // 펫 태깅은 1개(detail1)에만 있으니 DetailPet 벌크 저장은 1번만 호출되어야 함
        verify(transactionDetailPetRepository, times(1)).saveAll(anyList());
    }

    @Test
    @DisplayName("실패 - 기존 분류 금액 + 새 분류 금액이 원본 결제 금액을 초과하면 입구컷")
    void bulkClassifyTransaction_Fail_ExceedAmount() {
        // given
        Integer userId = 1;
        Long transactionId = 100L;

        // 이번에 6만원을 추가로 분류하겠다는 요청
        TransactionBulkClassifyRequest.ClassificationDetail detail =
                new TransactionBulkClassifyRequest.ClassificationDetail(10, 60000L, "초과 테스트", null);
        TransactionBulkClassifyRequest request = new TransactionBulkClassifyRequest(
                List.of(detail)
        );

        UserGroup mockGroup = UserGroup.builder().build();
        ReflectionTestUtils.setField(mockGroup, "id", 1);
        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "userGroup", mockGroup);

        Transaction mockTx = Transaction.builder().build();
        ReflectionTestUtils.setField(mockTx, "id", transactionId);
        ReflectionTestUtils.setField(mockTx, "amount", 100000L); // 원본 10만원

        // 기존에 이미 5만원이 DB에 분류되어 있다고 가정
        TransactionDetail existingDetail = TransactionDetail.builder().build();
        ReflectionTestUtils.setField(existingDetail, "amount", 50000L);

        when(userRepository.findById(userId)).thenReturn(Optional.of(mockUser));
        when(transactionRepository.findById(transactionId)).thenReturn(Optional.of(mockTx));
        when(transactionDetailRepository.findByTransactionId(transactionId)).thenReturn(List.of(existingDetail));

        // when & then
        assertThatThrownBy(() -> transactionDetailService.bulkClassifyTransaction(userId, transactionId, request))
                .isInstanceOf(BusinessException.class);
    }
}