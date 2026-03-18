package com.ssafy.petfolio.domain.transaction.service;

import com.ssafy.petfolio.domain.transaction.dto.response.TransactionClassifyResponse;
import com.ssafy.petfolio.domain.transaction.entity.TransactionDetailPet;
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
    @DisplayName("벌크 결제 분류 성공 (최초) - 10만원 결제를 펫 용품 6만원, 미분류(내 간식) 4만원으로 쪼개기")
    void bulkClassifyTransaction_Success() {
        // given
        Integer userId = 1;
        Long transactionId = 100L;
        Integer petId = 5;

        TransactionBulkClassifyRequest.PetAllocation petAlloc =
                new TransactionBulkClassifyRequest.PetAllocation(petId, 60000L);
        TransactionBulkClassifyRequest.ClassificationDetail detail1 =
                new TransactionBulkClassifyRequest.ClassificationDetail(10, 60000L, "뽀삐 간식", List.of(petAlloc));
        TransactionBulkClassifyRequest.ClassificationDetail detail2 =
                new TransactionBulkClassifyRequest.ClassificationDetail(20, 40000L, "내 치킨", Collections.emptyList());

        TransactionBulkClassifyRequest request = new TransactionBulkClassifyRequest(
                List.of(detail1, detail2)
        );

        UserGroup mockGroup = UserGroup.builder().build();
        ReflectionTestUtils.setField(mockGroup, "id", 1);
        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "userGroup", mockGroup);

        Pet mockPet = Pet.builder().build();
        ReflectionTestUtils.setField(mockPet, "id", petId);
        ReflectionTestUtils.setField(mockPet, "userGroup", mockGroup);

        Category mockCategory1 = Category.builder().build();
        ReflectionTestUtils.setField(mockCategory1, "id", 10);
        Category mockCategory2 = Category.builder().build();
        ReflectionTestUtils.setField(mockCategory2, "id", 20);

        Transaction mockTx = Transaction.builder().build();
        ReflectionTestUtils.setField(mockTx, "id", transactionId);
        ReflectionTestUtils.setField(mockTx, "amount", 100000L);

        when(userRepository.findById(userId)).thenReturn(Optional.of(mockUser));
        when(transactionRepository.findById(transactionId)).thenReturn(Optional.of(mockTx));

        when(transactionDetailRepository.existsByTransactionId(transactionId)).thenReturn(false);

        when(categoryRepository.findAllById(anySet())).thenReturn(List.of(mockCategory1, mockCategory2));
        when(petRepository.findAllById(anySet())).thenReturn(List.of(mockPet));

        // when
        transactionDetailService.bulkClassifyTransaction(userId, transactionId, request);

        // then
        verify(transactionDetailRepository, times(1)).saveAll(anyList());
        verify(transactionDetailPetRepository, times(1)).saveAll(anyList());
    }

    @Test
    @DisplayName("실패 (최초) - 분류하려는 금액 총합이 원본 결제 금액을 초과하면 입구컷")
    void bulkClassifyTransaction_Fail_ExceedAmount() {
        // given
        Integer userId = 1;
        Long transactionId = 100L;

        // 원본 10만 원인데 이번에 15만 원을 분류하겠다는 요청으로 변경
        TransactionBulkClassifyRequest.ClassificationDetail detail =
                new TransactionBulkClassifyRequest.ClassificationDetail(10, 150000L, "초과 테스트", null);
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

        when(userRepository.findById(userId)).thenReturn(Optional.of(mockUser));
        when(transactionRepository.findById(transactionId)).thenReturn(Optional.of(mockTx));

        // 아직 분류된 적은 없다고 가정
        when(transactionDetailRepository.existsByTransactionId(transactionId)).thenReturn(false);

        // when & then
        assertThatThrownBy(() -> transactionDetailService.bulkClassifyTransaction(userId, transactionId, request))
                .isInstanceOf(BusinessException.class);
    }

    @Test
    @DisplayName("벌크 결제 분류 수정 성공 (PUT) - 기존 내역 싹 날리고 새로운 분류로 덮어쓰기")
    void updateClassifyTransaction_Success() {
        // given
        Integer userId = 1;
        Long transactionId = 100L;

        TransactionBulkClassifyRequest.PetAllocation petAlloc =
                new TransactionBulkClassifyRequest.PetAllocation(1, 70000L);
        TransactionBulkClassifyRequest.ClassificationDetail newDetail =
                new TransactionBulkClassifyRequest.ClassificationDetail(10, 70000L, "뉴 사료", List.of(petAlloc));

        TransactionBulkClassifyRequest request = new TransactionBulkClassifyRequest(
                List.of(newDetail)
        );

        UserGroup mockGroup = UserGroup.builder().build();
        ReflectionTestUtils.setField(mockGroup, "id", 1);
        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "userGroup", mockGroup);

        Pet mockPet = Pet.builder().build();
        ReflectionTestUtils.setField(mockPet, "id", 1);
        ReflectionTestUtils.setField(mockPet, "userGroup", mockGroup);

        Category mockCategory = Category.builder().build();
        ReflectionTestUtils.setField(mockCategory, "id", 10);

        Transaction mockTx = Transaction.builder().build();
        ReflectionTestUtils.setField(mockTx, "id", transactionId);
        ReflectionTestUtils.setField(mockTx, "amount", 100000L);

        TransactionDetail existingDetail = TransactionDetail.builder().build();
        ReflectionTestUtils.setField(existingDetail, "id", 999L);
        List<TransactionDetail> existingDetails = List.of(existingDetail);

        when(userRepository.findById(userId)).thenReturn(Optional.of(mockUser));
        when(transactionRepository.findById(transactionId)).thenReturn(Optional.of(mockTx));

        when(transactionDetailRepository.findByTransactionId(transactionId)).thenReturn(existingDetails);
        when(categoryRepository.findAllById(anySet())).thenReturn(List.of(mockCategory));
        when(petRepository.findAllById(anySet())).thenReturn(List.of(mockPet));

        // when
        transactionDetailService.updateClassifyTransaction(userId, transactionId, request);

        // then
        verify(transactionDetailPetRepository, times(1)).deleteByTransactionDetailIn(existingDetails);
        verify(transactionDetailRepository, times(1)).deleteAllInBatch(existingDetails);
        verify(transactionDetailRepository, times(1)).flush();

        verify(transactionDetailRepository, times(1)).saveAll(anyList());
        verify(transactionDetailPetRepository, times(1)).saveAll(anyList());
    }

    @Test
    @DisplayName("실패 (PUT) - 수정하려는 분류 금액 총합이 원본 결제 금액을 초과하면 입구컷")
    void updateClassifyTransaction_Fail_ExceedAmount() {
        // given
        Integer userId = 1;
        Long transactionId = 100L;

        TransactionBulkClassifyRequest.ClassificationDetail detail =
                new TransactionBulkClassifyRequest.ClassificationDetail(10, 150000L, "초과 테스트", null);
        TransactionBulkClassifyRequest request = new TransactionBulkClassifyRequest(
                List.of(detail)
        );

        UserGroup mockGroup = UserGroup.builder().build();
        ReflectionTestUtils.setField(mockGroup, "id", 1);
        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "userGroup", mockGroup);

        Transaction mockTx = Transaction.builder().build();
        ReflectionTestUtils.setField(mockTx, "id", transactionId);
        ReflectionTestUtils.setField(mockTx, "amount", 100000L);

        when(userRepository.findById(userId)).thenReturn(Optional.of(mockUser));
        when(transactionRepository.findById(transactionId)).thenReturn(Optional.of(mockTx));

        // when & then
        assertThatThrownBy(() -> transactionDetailService.updateClassifyTransaction(userId, transactionId, request))
                .isInstanceOf(BusinessException.class);

        verify(transactionDetailRepository, never()).deleteAllInBatch(any());
        verify(transactionDetailRepository, never()).saveAll(any());
    }

    @Test
    @DisplayName("조회 성공 - N+1 없이 1방 쿼리로 데이터 조회 및 DTO 매핑 완벽 검증")
    void getClassifyTransaction_Success() {
        // given
        Long transactionId = 100L;

        // 1. Mock 카테고리 & 펫 세팅
        Category mockCategory = Category.builder().build();
        ReflectionTestUtils.setField(mockCategory, "id", 10);
        ReflectionTestUtils.setField(mockCategory, "name", "사료/간식");

        Pet mockPet = Pet.builder().build();
        ReflectionTestUtils.setField(mockPet, "id", 1);
        ReflectionTestUtils.setField(mockPet, "name", "뽀삐");

        // 2. 부모 엔티티 (TransactionDetail) 세팅
        TransactionDetail mockDetail = TransactionDetail.builder().build();
        ReflectionTestUtils.setField(mockDetail, "id", 999L);
        ReflectionTestUtils.setField(mockDetail, "amount", 50000L);
        ReflectionTestUtils.setField(mockDetail, "memo", "뽀삐 간식 샀음");
        ReflectionTestUtils.setField(mockDetail, "category", mockCategory);

        // 3. 자식 엔티티 (TransactionDetailPet) 세팅
        TransactionDetailPet mockDetailPet = TransactionDetailPet.builder()
                .transactionDetail(mockDetail)
                .pet(mockPet)
                .allocatedAmount(50000L)
                .build();

        // 💡 핵심: 양방향 매핑 세팅! 이걸 해줘야 서비스의 stream() 로직에서 detail.getDetailPets()를 읽을 수 있음.
        ReflectionTestUtils.setField(mockDetail, "detailPets", List.of(mockDetailPet));

        // 4. Mocking
        when(transactionRepository.existsById(transactionId)).thenReturn(true);
        when(transactionDetailRepository.findByTransactionIdWithAllRelations(transactionId))
                .thenReturn(List.of(mockDetail));

        // when
        TransactionClassifyResponse response = transactionDetailService.getClassifyTransaction(transactionId);

        // then
        // 1. DTO 매핑이 정확히 되었는지 팩트 체크
        org.assertj.core.api.Assertions.assertThat(response.transactionId()).isEqualTo(transactionId);
        org.assertj.core.api.Assertions.assertThat(response.classifications()).hasSize(1);

        var classification = response.classifications().get(0);
        org.assertj.core.api.Assertions.assertThat(classification.categoryId()).isEqualTo(10);
        org.assertj.core.api.Assertions.assertThat(classification.categoryName()).isEqualTo("사료/간식");
        org.assertj.core.api.Assertions.assertThat(classification.amount()).isEqualTo(50000L);

        org.assertj.core.api.Assertions.assertThat(classification.petAllocations()).hasSize(1);
        org.assertj.core.api.Assertions.assertThat(classification.petAllocations().get(0).petName()).isEqualTo("뽀삐");
        org.assertj.core.api.Assertions.assertThat(classification.petAllocations().get(0).allocatedAmount()).isEqualTo(50000L);

        // 2. 쿼리 메서드 호출 횟수 검증
        verify(transactionRepository, times(1)).existsById(transactionId);
        verify(transactionDetailRepository, times(1)).findByTransactionIdWithAllRelations(transactionId);
    }

    @Test
    @DisplayName("실패 - 존재하지 않는 결제 내역 ID로 조회 시 즉시 입구 컷")
    void getClassifyTransaction_Fail_NotFound() {
        // given
        Long transactionId = 999L;
        when(transactionRepository.existsById(transactionId)).thenReturn(false);

        // when & then
        assertThatThrownBy(() -> transactionDetailService.getClassifyTransaction(transactionId))
                .isInstanceOf(BusinessException.class);

        // 예외가 터졌으니 무거운 1방 쿼리는 아예 DB로 날아가지도 않았음을 증명
        verify(transactionDetailRepository, never()).findByTransactionIdWithAllRelations(any());
    }

}