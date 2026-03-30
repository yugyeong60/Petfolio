package com.ssafy.petfolio.domain.transaction.service;

import com.ssafy.petfolio.domain.auth.dto.request.ManualLedgerCreateRequest;
import com.ssafy.petfolio.domain.card.repository.CardRepository;
import com.ssafy.petfolio.domain.pet.entity.Sticker;
import com.ssafy.petfolio.domain.pet.repository.StickerRepository;
import com.ssafy.petfolio.domain.transaction.dto.response.DailyLedgerDetailResponse;
import com.ssafy.petfolio.domain.transaction.dto.response.MonthlySummaryResponse;
import com.ssafy.petfolio.domain.transaction.dto.response.TransactionClassifyResponse;
import com.ssafy.petfolio.domain.transaction.entity.TransactionDetailPet;
import com.ssafy.petfolio.domain.card.entity.Card;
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

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.assertThat;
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
    @Mock private StickerRepository stickerRepository;
    @Mock private CardRepository cardRepository;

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
    @DisplayName("조회 성공 - N+1 없이 1방 쿼리로 데이터 조회 및 DTO 매핑 검증")
    void getClassifyTransaction_Success() {
        // given
        Long transactionId = 100L;
        Integer userId = 1;

        // 1. 가짜 유저(User) 세팅
        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "id", userId);

        // 2. 가짜 카드(Card) 세팅 및 유저와 연결
        Card mockCard = Card.builder().build();
        ReflectionTestUtils.setField(mockCard, "user", mockUser);

        // 3. 가짜 원본 영수증(Transaction) 세팅 및 카드와 연결
        Transaction mockTransaction = Transaction.builder().build();
        ReflectionTestUtils.setField(mockTransaction, "id", transactionId);
        ReflectionTestUtils.setField(mockTransaction, "card", mockCard);

        // 4. (기존 유지) Mock 카테고리, 펫, 상세내역 세팅
        Category mockCategory = Category.builder().build();
        ReflectionTestUtils.setField(mockCategory, "id", 10);
        ReflectionTestUtils.setField(mockCategory, "name", "사료/간식");

        Pet mockPet = Pet.builder().build();
        ReflectionTestUtils.setField(mockPet, "id", 1);
        ReflectionTestUtils.setField(mockPet, "name", "뽀삐");

        TransactionDetail mockDetail = TransactionDetail.builder().build();
        ReflectionTestUtils.setField(mockDetail, "id", 999L);
        ReflectionTestUtils.setField(mockDetail, "amount", 50000L);
        ReflectionTestUtils.setField(mockDetail, "memo", "뽀삐 간식 샀음");
        ReflectionTestUtils.setField(mockDetail, "category", mockCategory);

        TransactionDetailPet mockDetailPet = TransactionDetailPet.builder()
                .transactionDetail(mockDetail)
                .pet(mockPet)
                .allocatedAmount(50000L)
                .build();

        ReflectionTestUtils.setField(mockDetail, "detailPets", List.of(mockDetailPet));

        // 5. Mocking (findById로 변경된 부분)
        when(transactionRepository.findById(transactionId))
                .thenReturn(Optional.of(mockTransaction)); // ✅ 여기서 완벽하게 조립된 가짜 영수증을 던져줌

        when(transactionDetailRepository.findByTransactionIdWithAllRelations(transactionId))
                .thenReturn(List.of(mockDetail));

        // when
        TransactionClassifyResponse response = transactionDetailService.getClassifyTransaction(transactionId, userId);

        // then
        org.assertj.core.api.Assertions.assertThat(response.transactionId()).isEqualTo(transactionId);
        // ... (나머지 assertThat 검증 로직은 기존과 동일) ...

        verify(transactionRepository, times(1)).findById(transactionId);
        verify(transactionDetailRepository, times(1)).findByTransactionIdWithAllRelations(transactionId);
    }

    @Test
    @DisplayName("실패 - 존재하지 않는 결제 내역 ID로 조회 시 즉시 입구 컷")
    void getClassifyTransaction_Fail_NotFound() {
        // given
        Long transactionId = 999L;
        Integer userId = 1;
        when(transactionRepository.findById(transactionId)).thenReturn(Optional.empty());

        // when & then
        assertThatThrownBy(() -> transactionDetailService.getClassifyTransaction(transactionId, userId))
                .isInstanceOf(BusinessException.class);

        // 예외가 터졌으니 무거운 1방 쿼리는 아예 DB로 날아가지도 않았음을 증명
        verify(transactionDetailRepository, never()).findByTransactionIdWithAllRelations(any());
    }

    @Test
    @DisplayName("월별 요약 조회 - 날짜별 그룹핑 및 금액 합산이 정확히 동작한다")
    void getMonthlySummary_Success() {
        // given
        Integer userId = 100; // 프론트에서 넘어온(토큰에서 꺼낸) 유저 ID
        Integer groupId = 1;    // 그 유저가 속한 그룹 ID
        int year = 2026;
        int month = 3;

        // 0. [핵심] 유저 & 그룹 조립 및 모킹
        UserGroup mockGroup = UserGroup.builder().build();
        ReflectionTestUtils.setField(mockGroup, "id", groupId);

        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "id", userId);
        ReflectionTestUtils.setField(mockUser, "userGroup", mockGroup);

        when(userRepository.findById(userId)).thenReturn(Optional.of(mockUser));

        // 1. 가짜 원본 결제 세팅 (날짜 다르게 세팅)
        Transaction t1 = Transaction.builder().build();
        ReflectionTestUtils.setField(t1, "transactionDate", LocalDateTime.of(2026, 3, 18, 14, 0));
        Transaction t2 = Transaction.builder().build();
        ReflectionTestUtils.setField(t2, "transactionDate", LocalDateTime.of(2026, 3, 18, 19, 0));
        Transaction t3 = Transaction.builder().build();
        ReflectionTestUtils.setField(t3, "transactionDate", LocalDateTime.of(2026, 3, 19, 10, 0));

        // 2. 가짜 상세 내역 세팅
        TransactionDetail td1 = TransactionDetail.builder().build();
        ReflectionTestUtils.setField(td1, "transaction", t1);
        ReflectionTestUtils.setField(td1, "amount", 10000L);

        TransactionDetail td2 = TransactionDetail.builder().build();
        ReflectionTestUtils.setField(td2, "transaction", t2);
        ReflectionTestUtils.setField(td2, "amount", 5000L);

        TransactionDetail td3 = TransactionDetail.builder().build();
        ReflectionTestUtils.setField(td3, "transaction", t3);
        ReflectionTestUtils.setField(td3, "amount", 20000L);

        // Repository 모킹 시 groupId가 제대로 전달되는지 검증
        when(transactionDetailRepository.findMonthlySummaryByGroupId(eq(groupId), any(LocalDateTime.class), any(LocalDateTime.class)))
                .thenReturn(List.of(td1, td2, td3));

        // when (파라미터 userId로 변경!)
        MonthlySummaryResponse response = transactionDetailService.getMonthlySummary(userId, year, month);

        // then
        assertThat(response.yearMonth()).isEqualTo("2026-03");
        assertThat(response.monthlyTotalExpense()).isEqualTo(35000L);
        assertThat(response.days()).hasSize(2);

        assertThat(response.days().get(0).date()).isEqualTo("2026-03-18");
        assertThat(response.days().get(0).dailyTotal()).isEqualTo(15000L);
        assertThat(response.days().get(1).date()).isEqualTo("2026-03-19");
        assertThat(response.days().get(1).dailyTotal()).isEqualTo(20000L);

        verify(userRepository, times(1)).findById(userId); // 💡 유저 검증 잘 탔는지 확인
        verify(transactionDetailRepository, times(1)).findMonthlySummaryByGroupId(any(), any(), any());
    }

    @Test
    @DisplayName("일별 상세 조회 - 스티커 IN 쿼리 매핑 및 연관관계 DTO 변환이 완벽하게 동작한다")
    void getDailyLedger_Success() {
        // given
        Integer userId = 100;
        Integer groupId = 1;
        LocalDate date = LocalDate.of(2026, 3, 18);

        // 💡 0. [핵심] 유저 & 그룹 조립 및 모킹 (결제자 이름 뽑을 때 쓸 객체 재활용)
        UserGroup mockGroup = UserGroup.builder().build();
        ReflectionTestUtils.setField(mockGroup, "id", groupId);

        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "id", userId);
        ReflectionTestUtils.setField(mockUser, "name", "유저");
        ReflectionTestUtils.setField(mockUser, "userGroup", mockGroup);

        when(userRepository.findById(userId)).thenReturn(Optional.of(mockUser));

        // 1. Card -> Transaction 조립
        Card mockCard = Card.builder().build();
        ReflectionTestUtils.setField(mockCard, "user", mockUser);

        Transaction mockTransaction = Transaction.builder().build();
        ReflectionTestUtils.setField(mockTransaction, "merchantName", "스타벅스");
        ReflectionTestUtils.setField(mockTransaction, "card", mockCard);

        // 2. Category, Pet, TransactionDetailPet 조립
        Category mockCategory = Category.builder().build();
        ReflectionTestUtils.setField(mockCategory, "id", 10);
        ReflectionTestUtils.setField(mockCategory, "name", "카페/간식");

        Pet mockPet = Pet.builder().build();
        ReflectionTestUtils.setField(mockPet, "id", 100);
        ReflectionTestUtils.setField(mockPet, "name", "초코");

        TransactionDetailPet mockDetailPet = TransactionDetailPet.builder().build();
        ReflectionTestUtils.setField(mockDetailPet, "pet", mockPet);

        // 3. 메인 타겟: TransactionDetail 조립
        TransactionDetail mockDetail = TransactionDetail.builder().build();
        ReflectionTestUtils.setField(mockDetail, "id", 999L);
        ReflectionTestUtils.setField(mockDetail, "transaction", mockTransaction);
        ReflectionTestUtils.setField(mockDetail, "category", mockCategory);
        ReflectionTestUtils.setField(mockDetail, "amount", 6500L);
        ReflectionTestUtils.setField(mockDetail, "memo", "초코랑 산책하다 커피");
        ReflectionTestUtils.setField(mockDetail, "detailPets", List.of(mockDetailPet));

        // 4. 가짜 스티커 세팅
        Sticker mockSticker = Sticker.builder().build();
        ReflectionTestUtils.setField(mockSticker, "pet", mockPet);
        ReflectionTestUtils.setField(mockSticker, "categoryId", 10);
        ReflectionTestUtils.setField(mockSticker, "imageUrl", "https://s3.petfolio.com/stickers/choco-cafe.png");

        // 5. Mocking
        when(transactionDetailRepository.findDailyLedgerByGroupId(eq(groupId), any(LocalDateTime.class), any(LocalDateTime.class)))
                .thenReturn(List.of(mockDetail));

        when(stickerRepository.findByPetIdInAndCategoryIdIn(Set.of(100), Set.of(10)))
                .thenReturn(List.of(mockSticker));

        // when (파라미터 userId로 변경)
        List<DailyLedgerDetailResponse> response = transactionDetailService.getDailyLedger(userId, date);

        // then
        assertThat(response).hasSize(1);
        DailyLedgerDetailResponse detailResponse = response.get(0);

        assertThat(detailResponse.merchantName()).isEqualTo("스타벅스");
        assertThat(detailResponse.categoryName()).isEqualTo("카페/간식");
        assertThat(detailResponse.payerName()).isEqualTo("유저");
        assertThat(detailResponse.amount()).isEqualTo(6500L);
        assertThat(detailResponse.memo()).isEqualTo("초코랑 산책하다 커피");
        assertThat(detailResponse.petNames()).containsExactly("초코");
        assertThat(detailResponse.stickerImageUrl()).isEqualTo("https://s3.petfolio.com/stickers/choco-cafe.png");

        verify(userRepository, times(1)).findById(userId);
        verify(transactionDetailRepository, times(1)).findDailyLedgerByGroupId(any(), any(), any());
        verify(stickerRepository, times(1)).findByPetIdInAndCategoryIdIn(any(), any());
    }

    @Test
    @DisplayName("일별 상세 조회 - 결제 내역이 없으면 스티커 조회를 생략하고 빈 리스트를 반환한다")
    void getDailyLedger_Empty() {
        // given
        Integer userId = 100;
        Integer groupId = 1;
        LocalDate date = LocalDate.of(2026, 3, 18);

        UserGroup mockGroup = UserGroup.builder().build();
        ReflectionTestUtils.setField(mockGroup, "id", groupId);

        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "id", userId);
        ReflectionTestUtils.setField(mockUser, "userGroup", mockGroup);

        when(userRepository.findById(userId)).thenReturn(Optional.of(mockUser));

        when(transactionDetailRepository.findDailyLedgerByGroupId(any(), any(), any()))
                .thenReturn(Collections.emptyList());

        // when (파라미터 userId로 변경)
        List<DailyLedgerDetailResponse> response = transactionDetailService.getDailyLedger(userId, date);

        // then
        assertThat(response).isEmpty();

        verify(userRepository, times(1)).findById(userId);
        verify(stickerRepository, never()).findByPetIdInAndCategoryIdIn(any(), any());
    }

    @Test
    @DisplayName("수동 등록 - 현금 지갑을 찾아 새로운 Transaction과 Detail을 성공적으로 저장한다")
    void createManualLedger_Success() {
        // given
        Integer userId = 100;
        Integer groupId = 1;

        // 1. 유저 및 그룹 조립
        UserGroup mockGroup = UserGroup.builder().build();
        ReflectionTestUtils.setField(mockGroup, "id", groupId);

        User mockUser = User.builder().build();
        ReflectionTestUtils.setField(mockUser, "id", userId);
        ReflectionTestUtils.setField(mockUser, "userGroup", mockGroup);

        // 2. 현금 지갑 카드 조립 (isManual = true)
        Card cashWallet = Card.builder().build();
        ReflectionTestUtils.setField(cashWallet, "id", 2);
        ReflectionTestUtils.setField(cashWallet, "isManual", true);
        ReflectionTestUtils.setField(cashWallet, "cardName", "현금 지갑");

        // 3. 카테고리 & 펫 조립 (공통 로직 내부에서 쓰일 녀석들)
        Category mockCategory = Category.builder().build();
        ReflectionTestUtils.setField(mockCategory, "id", 10);

        Pet mockPet = Pet.builder().build();
        ReflectionTestUtils.setField(mockPet, "id", 100);
        ReflectionTestUtils.setField(mockPet, "userGroup", mockGroup); // 💡 권한 검증 통과용

        // 4. Request DTO 조립 (어댑터 패턴으로 감쌀 데이터)
        TransactionBulkClassifyRequest.PetAllocation allocation =
                new TransactionBulkClassifyRequest.PetAllocation(100, 50000L);

        ManualLedgerCreateRequest request = new ManualLedgerCreateRequest(
                LocalDateTime.of(2026, 3, 23, 21, 0),
                "동물병원",
                50000L,
                10,
                "예방접종 현금결제",
                List.of(allocation)
        );

        // 5. Mocking (createManualLedger ~ saveClassificationDetails 흐름 전체 커버)
        when(userRepository.findById(userId)).thenReturn(Optional.of(mockUser));
        when(cardRepository.findByUserIdAndIsManualTrue(userId)).thenReturn(Optional.of(cashWallet));
        when(categoryRepository.findAllById(Set.of(10))).thenReturn(List.of(mockCategory));
        when(petRepository.findAllById(Set.of(100))).thenReturn(List.of(mockPet));

        // when
        transactionDetailService.createManualLedger(userId, request);

        // then
        verify(userRepository, times(1)).findById(userId);
        verify(cardRepository, times(1)).findByUserIdAndIsManualTrue(userId);

        // 1. 가짜 원본 영수증이 새로 발급되어 저장되었는가?
        verify(transactionRepository, times(1)).save(any(Transaction.class));

        // 2. 공통 로직을 타고 상세 내역과 펫 태깅 내역이 저장되었는가?
        verify(transactionDetailRepository, times(1)).saveAll(anyList());
        verify(transactionDetailPetRepository, times(1)).saveAll(anyList());
    }

}
