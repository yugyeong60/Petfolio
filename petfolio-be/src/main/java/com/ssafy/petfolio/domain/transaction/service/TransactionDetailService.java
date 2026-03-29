package com.ssafy.petfolio.domain.transaction.service;

import com.ssafy.petfolio.domain.auth.dto.request.ManualLedgerCreateRequest;
import com.ssafy.petfolio.domain.card.entity.Card;
import com.ssafy.petfolio.domain.card.repository.CardRepository;
import com.ssafy.petfolio.domain.pet.entity.Sticker;
import com.ssafy.petfolio.domain.pet.repository.StickerRepository;
import com.ssafy.petfolio.domain.transaction.dto.request.AiFeedbackRequest;
import com.ssafy.petfolio.domain.transaction.dto.request.TransactionBulkClassifyRequest;
import com.ssafy.petfolio.domain.transaction.dto.response.DailyLedgerDetailResponse;
import com.ssafy.petfolio.domain.transaction.dto.response.DailySummaryResponse;
import com.ssafy.petfolio.domain.transaction.dto.response.MonthlySummaryResponse;
import com.ssafy.petfolio.domain.transaction.dto.response.TransactionClassifyResponse;
import com.ssafy.petfolio.domain.transaction.general.DailySumProjection;
import com.ssafy.petfolio.domain.transaction.general.DailyAmountProjection;
import com.ssafy.petfolio.domain.transaction.general.TopCategoryProjection;
import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.pet.repository.PetRepository;
import com.ssafy.petfolio.domain.transaction.entity.Category;
import com.ssafy.petfolio.domain.transaction.entity.Transaction;
import com.ssafy.petfolio.domain.transaction.entity.TransactionDetail;
import com.ssafy.petfolio.domain.transaction.entity.TransactionDetailPet;
import com.ssafy.petfolio.domain.transaction.repository.CategoryRepository;
import com.ssafy.petfolio.domain.transaction.repository.TransactionDetailPetRepository;
import com.ssafy.petfolio.domain.transaction.repository.TransactionDetailRepository;
import com.ssafy.petfolio.domain.transaction.repository.TransactionRepository;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.service.AiAsyncService;
import com.ssafy.petfolio.global.exception.BusinessException;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class TransactionDetailService {

    private final UserRepository userRepository;
    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final TransactionDetailRepository transactionDetailRepository;
    private final PetRepository petRepository;
    private final TransactionDetailPetRepository transactionDetailPetRepository;
    private final StickerRepository stickerRepository;
    private final CardRepository cardRepository;
    private final AiAsyncService aiAsyncService;
    @Transactional
    public void bulkClassifyTransaction(Integer userId, Long transactionId, TransactionBulkClassifyRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        UserGroup group = user.getUserGroup();
        if (group == null) throw new BusinessException(GlobalErrorCode.GROUP_NOT_FOUND);

        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.TRANSACTION_NOT_FOUND));

        if (transactionDetailRepository.existsByTransactionId(transactionId)) {
            throw new BusinessException(GlobalErrorCode.ALREADY_CLASSIFIED);
        }

        if (request.getTotalClassifiedAmount() > transaction.getAmount()) {
            throw new BusinessException(GlobalErrorCode.TRANSACTION_EXCEED);
        }

        Boolean predictedIsPet = transaction.getIsPetExpense();

        Integer primaryCategoryId = request.classifications().stream()
                .max(Comparator.comparing(TransactionBulkClassifyRequest.ClassificationDetail::amount))
                .map(TransactionBulkClassifyRequest.ClassificationDetail::categoryId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.INVALID_INPUT_VALUE));

        Category primaryCategory = categoryRepository.findById(primaryCategoryId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND));

        transaction.updateCategory(primaryCategory);
        transaction.updateClassification(true);
        transaction.updatePetExpense(true);

        saveClassificationDetails(transaction, group, request);

        // 1. 요청으로 들어온 분류 내역을 Map으로 변환 (빠른 매핑을 위해)
        Map<Integer, Long> classifiedAmountMap = request.classifications().stream()
                .collect(Collectors.toMap(
                        TransactionBulkClassifyRequest.ClassificationDetail::categoryId,
                        TransactionBulkClassifyRequest.ClassificationDetail::amount,
                        Long::sum // 혹시 모를 중복 방지
                ));


        List<AiFeedbackRequest.FinalTag> finalTags = request.classifications().stream()
                // 1. 카테고리 ID 기준으로 그룹화하면서, 같은 ID가 있으면 amount를 더함
                .collect(Collectors.toMap(
                        TransactionBulkClassifyRequest.ClassificationDetail::categoryId,
                        TransactionBulkClassifyRequest.ClassificationDetail::amount,
                        Long::sum
                ))
                // 2. Map의 Entry들을 순회하며 다시 FinalTag 리스트로 변환
                .entrySet().stream()
                .map(entry -> new AiFeedbackRequest.FinalTag(entry.getKey(), entry.getValue()))
                .toList();

        aiAsyncService.sendFeedbackAsync(transaction, user.getId().toString(), predictedIsPet, finalTags);
    }

    @Transactional
    public void updateClassifyTransaction(Integer userId, Long transactionId, TransactionBulkClassifyRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));
        UserGroup group = user.getUserGroup();
        if (group == null) throw new BusinessException(GlobalErrorCode.GROUP_NOT_FOUND);

        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND));

        if (request.getTotalClassifiedAmount() > transaction.getAmount()) { // 기존에 분류된 금액 + 새로 분류하려는 금액이 원본 거래 금액보다 크면 안 됨
            throw new BusinessException(GlobalErrorCode.TRANSACTION_EXCEED);
        }

        // 기존 분류 내역 싹 다 조회
        List<TransactionDetail> existingDetails = transactionDetailRepository.findByTransactionId(transactionId);

        if (!existingDetails.isEmpty()) {
            transactionDetailPetRepository.deleteByTransactionDetailIn(existingDetails);
            transactionDetailRepository.deleteAllInBatch(existingDetails); // deleteAllInBatch으로 최적화 (영속성 컨텍스트 무시하고 바로 DB에서 삭제)

            transactionDetailRepository.flush();
        }

        Integer primaryCategoryId = request.classifications().stream()
                .max(Comparator.comparing(TransactionBulkClassifyRequest.ClassificationDetail::amount))
                .map(TransactionBulkClassifyRequest.ClassificationDetail::categoryId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.INVALID_INPUT_VALUE));

        Category primaryCategory = categoryRepository.findById(primaryCategoryId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND));

        transaction.updateCategory(primaryCategory);
        transaction.updateClassification(true);
        transaction.updatePetExpense(true);

        saveClassificationDetails(transaction, group, request);
    }

    @Transactional
    public void createManualLedger(Integer userId, @Valid ManualLedgerCreateRequest request) {
        // 1. 유저 및 그룹 정보 획득
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        // 2. 해당 유저의 '현금 지갑' 찾아오기
        Card cashWallet = cardRepository.findByUserIdAndIsManualTrue(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.CARD_NOT_FOUND));

        String manualUniqueNo = "MANUAL-" + java.util.UUID.randomUUID().toString(); // 수동 등록 거래임을 나타내는 고유 번호 생성 (예: "MANUAL-xxxx-xxxx-xxxx")

        // 3. 수동 결제 내역을 위한 가상 영수증(Transaction) 생성
        Transaction newTransaction = Transaction.builder()
                .card(cashWallet)
                .amount(request.amount())
                .merchantName(request.merchantName())
                .transactionDate(request.transactionDate())
                .transactionUniqueNo(manualUniqueNo)
                .isClassified(true) // 수동 등록은 처음부터 분류된 상태로 생성
                .isPetExpense(true) // 수동 등록은 펫 관련 지출로 간주
                .isAiClassified(true) // AI 분류 여부도 true로 설정
                .build();

        transactionRepository.save(newTransaction);

        // 4. 수동 등록 요청을 기존 벌크 로직이 이해할 수 있게 포장
        TransactionBulkClassifyRequest.ClassificationDetail detailAdapter =
                new TransactionBulkClassifyRequest.ClassificationDetail(
                        request.categoryId(),
                        request.amount(),
                        request.memo(),
                        request.petAllocations()
                );

        TransactionBulkClassifyRequest wrapperRequest =
                new TransactionBulkClassifyRequest(List.of(detailAdapter));

        // 5. 공통 로직 호출!
        saveClassificationDetails(newTransaction, user.getUserGroup(), wrapperRequest);
    }

    @Transactional
    public void deleteManualLedger(Integer userId, Long transactionId) {
        // 1. 거래 내역 조회
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND));

        // 2. 권한 및 수동 등록 여부 검증
        if (!transaction.getCard().getUser().getId().equals(userId)) {
            throw new BusinessException(GlobalErrorCode.FORBIDDEN);
        }

        if (!Boolean.TRUE.equals(transaction.getCard().isManual()) ||
                transaction.getTransactionUniqueNo() == null ||
                !transaction.getTransactionUniqueNo().startsWith("MANUAL-")) {
            throw new BusinessException(GlobalErrorCode.NOT_MANUAL_LEDGER);
        }

        // 3. 연관된 상세 내역과 펫 분배 내역 삭제
        List<TransactionDetail> existingDetails = transactionDetailRepository.findByTransactionId(transactionId);
        if (!existingDetails.isEmpty()) {
            transactionDetailPetRepository.deleteByTransactionDetailIn(existingDetails);
            transactionDetailRepository.deleteAllInBatch(existingDetails);
            transactionDetailRepository.flush();
        }

        // 4. 거래 본체 삭제
        transactionRepository.delete(transaction);
    }

    // 분류 저장 로직을 별도 메서드로 분리
    private void saveClassificationDetails(Transaction transaction, UserGroup group, TransactionBulkClassifyRequest request) {

        Set<Integer> categoryIds = request.classifications().stream()
                .map(TransactionBulkClassifyRequest.ClassificationDetail::categoryId)
                .collect(Collectors.toSet());

        Set<Integer> petIds = request.classifications().stream()
                .filter(c -> c.petAllocations() != null)
                .flatMap(c -> c.petAllocations().stream())
                .map(TransactionBulkClassifyRequest.PetAllocation::petId)
                .collect(Collectors.toSet());

        Map<Integer, Category> categoryMap = categoryRepository.findAllById(categoryIds).stream()
                .collect(Collectors.toMap(Category::getId, c -> c));
        Map<Integer, Pet> petMap = petRepository.findAllById(petIds).stream()
                .collect(Collectors.toMap(Pet::getId, p -> p));

        List<TransactionDetail> detailsToSave = new ArrayList<>();
        List<TransactionDetailPet> detailPetsToSave = new ArrayList<>();

        for (var classification : request.classifications()) {
            classification.validatePetMath();

            Category category = categoryMap.get(classification.categoryId());
            if (category == null) throw new BusinessException(GlobalErrorCode.NOT_FOUND);

            TransactionDetail detail = TransactionDetail.builder()
                    .transaction(transaction)
                    .group(group)
                    .category(category)
                    .amount(classification.amount())
                    .memo(classification.memo())
                    .build();
            detailsToSave.add(detail);

            if (classification.petAllocations() != null) {
                for (var allocation : classification.petAllocations()) {
                    Pet pet = petMap.get(allocation.petId());
                    if (pet == null) throw new BusinessException(GlobalErrorCode.NOT_FOUND);

                    if (!pet.getUserGroup().getId().equals(group.getId())) {
                        throw new BusinessException(GlobalErrorCode.FORBIDDEN);
                    }

                    TransactionDetailPet detailPet = TransactionDetailPet.builder()
                            .transactionDetail(detail)
                            .pet(pet)
                            .allocatedAmount(allocation.allocatedAmount())
                            .build();
                    detailPetsToSave.add(detailPet);
                }
            }
        }

        transactionDetailRepository.saveAll(detailsToSave);
        if (!detailPetsToSave.isEmpty()) {
            transactionDetailPetRepository.saveAll(detailPetsToSave);
        }
    }

    @Transactional(readOnly = true)
    public TransactionClassifyResponse getClassifyTransaction(Long transactionId, Integer userId) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND));

        if (!transaction.getCard().getUser().getId().equals(userId)) {
            log.warn("데이터 접근 권한 위반 감지. UserId: {}, TransactionId: {}", userId, transactionId);
            throw new BusinessException(GlobalErrorCode.FORBIDDEN);
        }

        List<TransactionDetail> details = transactionDetailRepository.findByTransactionIdWithAllRelations(transactionId);

        List<TransactionClassifyResponse.ClassificationDetailResponse> classificationResponses = details.stream()
                .map(detail -> {
                    List<TransactionClassifyResponse.PetAllocationResponse> petResponses = detail.getDetailPets().stream()
                            .map(dp -> new TransactionClassifyResponse.PetAllocationResponse(
                                    dp.getPet().getId(),
                                    dp.getPet().getName(),
                                    dp.getAllocatedAmount()
                            ))
                            .toList();

                    return new TransactionClassifyResponse.ClassificationDetailResponse(
                            detail.getCategory().getId(),
                            detail.getCategory().getName(), // Fetch Join 했으므로 N+1 발생 x
                            detail.getAmount(),
                            detail.getMemo(),
                            petResponses
                    );
                })
                .toList();

        return new TransactionClassifyResponse(transactionId, classificationResponses);
    }

    @Transactional(readOnly = true)
    public MonthlySummaryResponse getMonthlySummary(Integer userId, int year, int month) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));
        Integer groupId = user.getUserGroup().getId();

        // 1. 날짜 세팅 (이번 달 & 저번 달)
        LocalDateTime currentStart = LocalDateTime.of(year, month, 1, 0, 0);
        LocalDateTime currentEnd = currentStart.plusMonths(1);
        LocalDateTime lastStart = currentStart.minusMonths(1);

        // 2. DB에서 일별 합계 & 최다 소비 카테고리 꺼내기 (Java 단에서 Timezone 적용하여 일별 합계 산출)
        List<DailyAmountProjection> currentAmounts = transactionDetailRepository.findMonthlyAmounts(groupId, currentStart, currentEnd);
        List<DailyAmountProjection> lastAmounts = transactionDetailRepository.findMonthlyAmounts(groupId, lastStart, currentStart);

        List<TopCategoryProjection> topCategoryList = transactionDetailRepository.findTopCategory(groupId, currentStart, currentEnd, PageRequest.of(0, 1));

        // 3. 최다 소비 카테고리 매핑 (데이터 없으면 null)
        MonthlySummaryResponse.TopCategoryStat topCategoryStat = topCategoryList.isEmpty() ? null :
                new MonthlySummaryResponse.TopCategoryStat(
                        topCategoryList.get(0).getCategoryId(),
                        topCategoryList.get(0).getCategoryName(),
                        topCategoryList.get(0).getTotalAmount()
                );

        // 4. 누적합(Cumulative Sum) 그래프 데이터 계산
        int currentMonthLastDay = currentStart.toLocalDate().lengthOfMonth();
        int lastMonthLastDay = lastStart.toLocalDate().lengthOfMonth();

        Map<Integer, Long> currentSumMap = aggregateDailyAmounts(currentAmounts);
        Map<Integer, Long> lastSumMap = aggregateDailyAmounts(lastAmounts);

        List<MonthlySummaryResponse.DailyCumulativeStat> currentTrend = calculateCumulativeTrend(currentSumMap, currentMonthLastDay);
        List<MonthlySummaryResponse.DailyCumulativeStat> lastTrend = calculateCumulativeTrend(lastSumMap, lastMonthLastDay);

        // 5. 기존 캘린더 렌더링용 일별 리스트 (DB에서 꺼낸 후 Java Timezone 기준으로 매핑 및 오름차순 정렬)
        List<DailySummaryResponse> dailyResponses = currentSumMap.entrySet().stream()
                .sorted(Map.Entry.comparingByKey())
                .map(entry -> new DailySummaryResponse(currentStart.withDayOfMonth(entry.getKey()).toLocalDate().toString(), entry.getValue()))
                .toList();

        long monthlyTotal = dailyResponses.stream().mapToLong(DailySummaryResponse::dailyTotal).sum();
        String yearMonthStr = String.format("%04d-%02d", year, month);

        return new MonthlySummaryResponse(yearMonthStr, monthlyTotal, topCategoryStat, lastTrend, currentTrend, dailyResponses);
    }

    private Map<Integer, Long> aggregateDailyAmounts(List<DailyAmountProjection> amounts) {
        return amounts.stream()
                .collect(Collectors.groupingBy(
                        p -> p.getTxDate().getDayOfMonth(),
                        Collectors.summingLong(DailyAmountProjection::getAmount)
                ));
    }

    // Map을 받아서 1일부터 말일까지 '누적합' 배열로 만들어주는 유틸 로직
    private List<MonthlySummaryResponse.DailyCumulativeStat> calculateCumulativeTrend(Map<Integer, Long> sumMap, int lastDayOfMonth) {
        List<MonthlySummaryResponse.DailyCumulativeStat> trend = new ArrayList<>();
        long cumulativeSum = 0L;

        // 1일부터 그 달의 마지막 날까지 쭉 돌면서 누적! (지출 없는 날도 그래프 선은 이어져야 하니까 이전 값 유지)
        for (int i = 1; i <= lastDayOfMonth; i++) {
            cumulativeSum += sumMap.getOrDefault(i, 0L);
            trend.add(new MonthlySummaryResponse.DailyCumulativeStat(i, cumulativeSum));
        }
        return trend;
    }

    @Transactional(readOnly = true)
    public List<DailyLedgerDetailResponse> getDailyLedger(Integer userId, LocalDate date) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));
        UserGroup group = user.getUserGroup();

        if (group == null) throw new BusinessException(GlobalErrorCode.GROUP_NOT_FOUND);
        Integer groupId = group.getId();
        LocalDateTime startDate = date.atStartOfDay();
        LocalDateTime endDate = date.plusDays(1).atStartOfDay();

        List<TransactionDetail> details = transactionDetailRepository.findDailyLedgerByGroupId(groupId, startDate, endDate);

        if (details.isEmpty()) {
            return Collections.emptyList();
        }

        Set<Integer> petIds = new HashSet<>();
        Set<Integer> categoryIds = new HashSet<>();

        details.forEach(td -> {
            categoryIds.add(td.getCategory().getId());
            td.getDetailPets().forEach(dp -> petIds.add(dp.getPet().getId()));
        });

        List<Sticker> stickers = petIds.isEmpty() ? Collections.emptyList() :
                stickerRepository.findByPetIdInAndCategoryIdIn(petIds, categoryIds);

        Map<String, String> stickerMap = stickers.stream()
                .collect(Collectors.toMap(
                        s -> s.getPet().getId() + "-" + s.getCategoryId(),
                        Sticker::getImageUrl,
                        (existing, replacement) -> existing // 펫-카테고리 중복 스티커가 있으면 첫 번째 것만 유지
                ));

        return details.stream().map(td -> {
            String stickerImageUrl = null;
            Integer categoryId = td.getCategory().getId();

                        if (!td.getDetailPets().isEmpty()) {
                                stickerImageUrl = td.getDetailPets().stream()
                                                .map(dp -> stickerMap.get(dp.getPet().getId() + "-" + categoryId))
                                                .filter(Objects::nonNull)
                                                .findFirst()
                                                .orElse(null);
                        }

            return new DailyLedgerDetailResponse(
                    td.getTransaction().getId(),
                    td.getId(),
                    td.getTransaction().getMerchantName(),
                    td.getCategory().getName(),
                    td.getTransaction().getCard().getUser().getId(),
                    td.getTransaction().getCard().getUser().getName(),
                    td.getAmount(),
                    td.getMemo(),
                    td.getDetailPets().stream().map(dp -> dp.getPet().getName()).toList(),
                    stickerImageUrl
            );
        }).toList();
    }
}
