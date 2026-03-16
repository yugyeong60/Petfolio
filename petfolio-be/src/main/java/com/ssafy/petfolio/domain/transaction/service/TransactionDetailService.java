package com.ssafy.petfolio.domain.transaction.service;

import com.ssafy.petfolio.domain.transaction.dto.request.TransactionBulkClassifyRequest;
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

import java.util.List;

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

    // POST(최초 생성)와 PUT(수정/덮어쓰기)에서 공통으로 호출할 저장 로직
    private void saveClassificationDetails(Transaction transaction, UserGroup group, TransactionBulkClassifyRequest request) {

        for (var classification : request.classifications()) {
            // 내부 펫 금액 정합성 검증
            classification.validatePetMath();

            Category category = categoryRepository.findById(classification.categoryId())
                    .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND));

            // Detail 생성 및 저장
            TransactionDetail detail = TransactionDetail.builder()
                    .transaction(transaction)
                    .group(group)
                    .category(category)
                    .amount(classification.amount())
                    .memo(classification.memo())
                    .build();
            transactionDetailRepository.save(detail);

            // 펫 태깅이 있으면 DetailPet 생성 및 벌크 저장
            if (classification.petAllocations() != null && !classification.petAllocations().isEmpty()) {
                List<TransactionDetailPet> detailPets = classification.petAllocations().stream()
                        .map(allocation -> {
                            Pet pet = petRepository.findById(allocation.petId())
                                    .orElseThrow(() -> new BusinessException(GlobalErrorCode.PET_NOT_FOUND));

                            // 남의 펫 태깅 방지
                            if (!pet.getUserGroup().getId().equals(group.getId())) {
                                throw new BusinessException(GlobalErrorCode.FORBIDDEN);
                            }

                            return TransactionDetailPet.builder()
                                    .transactionDetail(detail)
                                    .pet(pet)
                                    .allocatedAmount(allocation.allocatedAmount())
                                    .build();
                        })
                        .toList();
                transactionDetailPetRepository.saveAll(detailPets);
            }
        }
    }
}