package com.ssafy.petfolio.domain.transaction.service;

import com.ssafy.petfolio.domain.transaction.dto.request.TransactionBulkClassifyRequest;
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
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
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

    @Transactional
    public void bulkClassifyTransaction(Integer userId, Long transactionId, TransactionBulkClassifyRequest request) {
        // 1. 유저, 그룹, 원본 결제 조회
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));
        UserGroup group = user.getUserGroup();
        if (group == null) throw new BusinessException(GlobalErrorCode.GROUP_NOT_FOUND);

        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.TRANSACTION_NOT_FOUND));

        // 2. 최초 생성 방어 로직
        boolean isAlreadyClassified = transactionDetailRepository.existsByTransactionId(transactionId);
        if (isAlreadyClassified) {
            throw new BusinessException(GlobalErrorCode.ALREADY_CLASSIFIED);
        }

        // 3. 이번 요청으로 분류하려는 금액 총합이 원본 금액을 넘는지 확인
        long newClassifiedAmount = request.getTotalClassifiedAmount();
        if (newClassifiedAmount > transaction.getAmount()) {
            throw new BusinessException(GlobalErrorCode.TRANSACTION_EXCEED);
        }

        // 4. 기존 벌크 저장 로직
        saveClassificationDetails(transaction, group, request);

        log.info("[Bulk Classify] 결제 ID: {} -> 최초 등록 완료", transactionId);
    }

    @Transactional
    public void updateClassifyTransaction(Integer userId, Long transactionId, TransactionBulkClassifyRequest request) {
        // 1. 유저, 그룹, 원본 결제 조회
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));
        UserGroup group = user.getUserGroup();
        if (group == null) throw new BusinessException(GlobalErrorCode.GROUP_NOT_FOUND);

        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND));

        // 2. 분류 총액이 원본 금액을 넘는지 팩트 체크
        if (request.getTotalClassifiedAmount() > transaction.getAmount()) {
            throw new BusinessException(GlobalErrorCode.TRANSACTION_EXCEED);
        }

        // 3. 기존 분류 내역 싹 다 조회
        List<TransactionDetail> existingDetails = transactionDetailRepository.findByTransactionId(transactionId);

        // 4. 기존 내역이 존재하면? 전부 삭제
        if (!existingDetails.isEmpty()) {
            // 자식(DetailPet)부터 지우고 -> 부모(Detail)를 지워야 FK 에러 안 터짐
            transactionDetailPetRepository.deleteByTransactionDetailIn(existingDetails);
            transactionDetailRepository.deleteAllInBatch(existingDetails); // deleteAll 대신 Batch를 써야 쿼리 1방으로 나감

            // 영속성 컨텍스트 강제 동기화
            transactionDetailRepository.flush();
        }

        // 5. 최적화해둔 공통 저장 로직 호출
        saveClassificationDetails(transaction, group, request);
    }

    // POST와 PUT이 공유하는 저장 로직
    private void saveClassificationDetails(Transaction transaction, UserGroup group, TransactionBulkClassifyRequest request) {

        // 1. [조회 최적화] 필요한 Category ID와 Pet ID를 싹 다 추출
        Set<Integer> categoryIds = request.classifications().stream()
                .map(TransactionBulkClassifyRequest.ClassificationDetail::categoryId)
                .collect(Collectors.toSet());

        Set<Integer> petIds = request.classifications().stream()
                .filter(c -> c.petAllocations() != null)
                .flatMap(c -> c.petAllocations().stream())
                .map(TransactionBulkClassifyRequest.PetAllocation::petId)
                .collect(Collectors.toSet());

        // 2. DB에서 한 방에(IN 쿼리) 가져와서 Map으로 변환 (O(1) 조회를 위해)
        Map<Integer, Category> categoryMap = categoryRepository.findAllById(categoryIds).stream()
                .collect(Collectors.toMap(Category::getId, c -> c));
        Map<Integer, Pet> petMap = petRepository.findAllById(petIds).stream()
                .collect(Collectors.toMap(Pet::getId, p -> p));

        // 3. 저장할 엔티티들을 담을 바구니 준비
        List<TransactionDetail> detailsToSave = new ArrayList<>();
        List<TransactionDetailPet> detailPetsToSave = new ArrayList<>();

        // 4. 반복문 돌면서 조립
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

                    // 객체 참조를 엮어두면, 나중에 detail이 save될 때 JPA가 ID를 넣어준다.
                    TransactionDetailPet detailPet = TransactionDetailPet.builder()
                            .transactionDetail(detail)
                            .pet(pet)
                            .allocatedAmount(allocation.allocatedAmount())
                            .build();
                    detailPetsToSave.add(detailPet);
                }
            }
        }

        // 5. 전부 모아서 한번에 Insert
        transactionDetailRepository.saveAll(detailsToSave);
        if (!detailPetsToSave.isEmpty()) {
            transactionDetailPetRepository.saveAll(detailPetsToSave);
        }
    }

    @Transactional(readOnly = true) // 성능 최적화 + 더티 체킹 방지
    public TransactionClassifyResponse getClassifyTransaction(Long transactionId, Integer userId) {
    // 1. Transaction(원본 결제 내역) 엔티티 먼저 조회
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND));

        // 2. 소유권 검증
        if (!transaction.getCard().getUser().getId().equals(userId)) {
            log.warn("데이터 접근 권한 위반 감지. UserId: {}, TransactionId: {}", userId, transactionId);
            throw new BusinessException(GlobalErrorCode.FORBIDDEN);
        }

        List<TransactionDetail> details = transactionDetailRepository.findByTransactionIdWithAllRelations(transactionId);

        // 3. 엔티티 -> DTO 변환
        List<TransactionClassifyResponse.ClassificationDetailResponse> classificationResponses = details.stream()
                .map(detail -> {
                    // 펫 태깅 내역 매핑
                    List<TransactionClassifyResponse.PetAllocationResponse> petResponses = detail.getDetailPets().stream()
                            .map(dp -> new TransactionClassifyResponse.PetAllocationResponse(
                                    dp.getPet().getId(),
                                    dp.getPet().getName(),
                                    dp.getAllocatedAmount()
                            ))
                            .toList();

                    // 부모 내역 매핑
                    return new TransactionClassifyResponse.ClassificationDetailResponse(
                            detail.getCategory().getId(),
                            detail.getCategory().getName(), // Fetch Join 했으므로 N+1 발생 x
                            detail.getAmount(),
                            detail.getMemo(),
                            petResponses
                    );
                })
                .toList();

        // 4. 최종 응답 객체 조립
        return new TransactionClassifyResponse(transactionId, classificationResponses);
    }
}