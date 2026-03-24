package com.ssafy.petfolio.domain.transaction.service;

import com.ssafy.petfolio.domain.auth.dto.request.ManualLedgerCreateRequest;
import com.ssafy.petfolio.domain.card.entity.Card;
import com.ssafy.petfolio.domain.card.repository.CardRepository;
import com.ssafy.petfolio.domain.pet.entity.Sticker;
import com.ssafy.petfolio.domain.pet.repository.StickerRepository;
import com.ssafy.petfolio.domain.transaction.dto.request.TransactionBulkClassifyRequest;
import com.ssafy.petfolio.domain.transaction.dto.response.DailyLedgerDetailResponse;
import com.ssafy.petfolio.domain.transaction.dto.response.DailySummaryResponse;
import com.ssafy.petfolio.domain.transaction.dto.response.MonthlySummaryResponse;
import com.ssafy.petfolio.domain.transaction.dto.response.TransactionClassifyResponse;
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
import com.ssafy.petfolio.global.exception.BusinessException;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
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

    @Transactional
    public void bulkClassifyTransaction(Integer userId, Long transactionId, TransactionBulkClassifyRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        UserGroup group = user.getUserGroup();
        if (group == null) throw new BusinessException(GlobalErrorCode.GROUP_NOT_FOUND);

        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.TRANSACTION_NOT_FOUND));

        boolean isAlreadyClassified = transactionDetailRepository.existsByTransactionId(transactionId);
        if (isAlreadyClassified) {
            throw new BusinessException(GlobalErrorCode.ALREADY_CLASSIFIED);
        }

        long newClassifiedAmount = request.getTotalClassifiedAmount();
        if (newClassifiedAmount > transaction.getAmount()) {
            throw new BusinessException(GlobalErrorCode.TRANSACTION_EXCEED);
        }

        saveClassificationDetails(transaction, group, request);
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
        UserGroup group = user.getUserGroup();

        if (group == null) throw new BusinessException(GlobalErrorCode.GROUP_NOT_FOUND);
        Integer groupId = group.getId();


        LocalDateTime startDate = LocalDateTime.of(year, month, 1, 0, 0);
        LocalDateTime endDate = startDate.plusMonths(1);

        List<TransactionDetail> details = transactionDetailRepository.findMonthlySummaryByGroupId(groupId, startDate, endDate);

        Map<String, Long> dailySumMap = details.stream()
                .collect(Collectors.groupingBy(
                        td -> td.getTransaction().getTransactionDate().toLocalDate().toString(),
                        Collectors.summingLong(TransactionDetail::getAmount) // 그룹핑된 애들의 amount를 다 더해버림
                ));

        List<DailySummaryResponse> dailyResponses = dailySumMap.entrySet().stream()
                .map(entry -> new DailySummaryResponse(entry.getKey(), entry.getValue()))
                .sorted(Comparator.comparing(DailySummaryResponse::date))
                .toList();

        long monthlyTotal = dailyResponses.stream().mapToLong(DailySummaryResponse::dailyTotal).sum();
        String yearMonthStr = String.format("%04d-%02d", year, month);

        return new MonthlySummaryResponse(yearMonthStr, monthlyTotal, dailyResponses);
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
                Integer firstPetId = td.getDetailPets().get(0).getPet().getId();
                stickerImageUrl = stickerMap.get(firstPetId + "-" + categoryId);
            }

            return new DailyLedgerDetailResponse(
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
