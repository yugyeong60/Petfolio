package com.ssafy.petfolio.domain.transaction.service;

import com.ssafy.petfolio.domain.transaction.dto.request.AiBatchAnalyzeRequest;
import com.ssafy.petfolio.domain.transaction.dto.request.UpdatePetExpenseRequest;
import com.ssafy.petfolio.domain.transaction.dto.response.TransactionSimpleResponse;
import com.ssafy.petfolio.domain.transaction.entity.Transaction;
import com.ssafy.petfolio.domain.transaction.repository.TransactionDetailPetRepository;
import com.ssafy.petfolio.domain.transaction.repository.TransactionDetailRepository;
import com.ssafy.petfolio.domain.transaction.repository.TransactionRepository;
import com.ssafy.petfolio.domain.user.dto.response.SsafyTransactionHistoryResponse;
import com.ssafy.petfolio.domain.card.entity.Card;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.card.repository.CardRepository;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.SsafyApiClient;
import com.ssafy.petfolio.global.common.dto.SliceResponse;
import com.ssafy.petfolio.global.common.dto.SyncTransactionResponse;
import com.ssafy.petfolio.global.common.service.AiAsyncService;
import com.ssafy.petfolio.global.exception.BusinessException;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Slice;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import org.springframework.util.StopWatch;
import org.springframework.data.domain.Pageable;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class TransactionService {

    private final UserRepository userRepository;
    private final CardRepository cardRepository;
    private final TransactionRepository transactionRepository;
    private final SsafyApiClient ssafyApiClient;
    private final AiAsyncService aiBatchAsyncService;
    private final TransactionDetailPetRepository transactionDetailPetRepository;
    private final TransactionDetailRepository transactionDetailRepository;

    @Transactional
    public SyncTransactionResponse syncTransactions(Integer userId, Integer cardId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));
        Card card = cardRepository.findById(cardId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.CARD_NOT_FOUND));

        // 1. SSAFY 외부 API 호출
        SsafyTransactionHistoryResponse response = ssafyApiClient.getTransactionHistory(
                user.getUserTokens(), card.getCardNo(), card.getCvc(),
                LocalDate.now().minusMonths(1).format(DateTimeFormatter.ofPattern("yyyyMMdd")),
                LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"))
        );
        List<SsafyTransactionHistoryResponse.TransactionDto> ssafyTransactions = response.getRec().getTransactionList();

        if (ssafyTransactions == null || ssafyTransactions.isEmpty()) return new SyncTransactionResponse(0, null);

        // 최근 1달치 고유번호만 뽑아서 리스트로 만듦`
        List<String> ssafyUniqueNos = ssafyTransactions.stream()
                .map(SsafyTransactionHistoryResponse.TransactionDto::getTransactionUniqueNo)
                .toList();

        // 2. 뽑은 1달치 번호 중에 DB에 이미 있는 놈만 찾아오라고 시킴!
        Set<String> existingUniqueNos = new HashSet<>(
                transactionRepository.findExistingUniqueNos(cardId, ssafyUniqueNos)
        );

        // 3. 중복을 거르고 진짜 내역만 추림
        List<SsafyTransactionHistoryResponse.TransactionDto> targetTransactions = ssafyTransactions.stream()
                .filter(tx -> !existingUniqueNos.contains(tx.getTransactionUniqueNo()))
                .toList();

        if (targetTransactions.isEmpty()) {
            return new SyncTransactionResponse(0, null);
        }

        String jobId = UUID.randomUUID().toString();

        List<Transaction> newTransactions = targetTransactions.stream()
                .map(tx -> Transaction.builder()
                        .card(card)
                        .amount(Long.valueOf(tx.getTransactionBalance()))
                        .transactionUniqueNo(tx.getTransactionUniqueNo())
                        .isPetExpense(false)
                        .isClassified(false)
                        .isAiClassified(false)
                        .merchantName(tx.getMerchantName())
                        .transactionDate(LocalDateTime.parse(tx.getTransactionDate() + tx.getTransactionTime(), DateTimeFormatter.ofPattern("yyyyMMddHHmmss")))
                        .build()
                ).toList();

        transactionRepository.saveAll(newTransactions);

        List<AiBatchAnalyzeRequest.TransactionInfo> aiTxInfos = targetTransactions.stream()
                .map(tx -> new AiBatchAnalyzeRequest.TransactionInfo(
                        tx.getTransactionUniqueNo(),
                        tx.getMerchantName(),
                        Long.valueOf(tx.getTransactionBalance()),
                        LocalDate.parse(tx.getTransactionDate(), DateTimeFormatter.ofPattern("yyyyMMdd")).toString()
                ))
                .toList();

        AiBatchAnalyzeRequest aiRequest = new AiBatchAnalyzeRequest(user.getId().toString(), aiTxInfos);
        List<Long> savedIds = newTransactions.stream().map(Transaction::getId).toList();

        aiBatchAsyncService.processAiBatchAnalysis(aiRequest, savedIds, jobId);

        log.info("[Sync] 총 {}건 DB 1차 저장 완료. JobId: {}", newTransactions.size(), jobId);

        // 🚀 3. 프론트에 개수랑 jobId 던져줌
        return new SyncTransactionResponse(newTransactions.size(), jobId);
    }

    @Transactional(readOnly = true)
    public SliceResponse<TransactionSimpleResponse> getTransactionsByCard(Integer cardId, Integer userId, Pageable pageable) {

        Card card = cardRepository.findById(cardId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND));

        if (!card.getUser().getId().equals(userId)) {
            log.warn("데이터 접근 권한 위반 감지. UserId: {}, CardId: {}", userId, cardId);
            throw new BusinessException(GlobalErrorCode.FORBIDDEN);
        }

        Slice<Transaction> transactionSlice = transactionRepository.findSliceByCardId(cardId, pageable);

        List<TransactionSimpleResponse> content = transactionSlice.getContent().stream()
                .map(t -> new TransactionSimpleResponse(
                        t.getId(),
                        t.getTransactionDate().toString(),
                        t.getMerchantName(),
                        t.getAmount(),
                        t.getCategory() != null ? t.getCategory().getId() : null,
                        t.getCategory() != null ? t.getCategory().getName() : null,
                        t.getIsPetExpense(),
                        t.getIsClassified(),
                        t.getIsAiClassified()
                ))
                .toList();

        return SliceResponse.of(content, transactionSlice.hasNext());
    }

    @Transactional
    public void updatePetExpense(Long transactionId, Integer userId, UpdatePetExpenseRequest request) {

        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND));

        if (!transaction.getCard().getUser().getId().equals(userId)) {
            throw new BusinessException(GlobalErrorCode.FORBIDDEN);
        }

        transaction.updateCategory(null);
        transaction.updateClassification(true);
        transaction.updatePetExpense(request.isPetExpense());
    }

    @Transactional
    public void resetTransactionClassification(Integer userId, Long transactionId) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.TRANSACTION_NOT_FOUND));

        // 권한 체크
        if (!transaction.getCard().getUser().getId().equals(userId)) {
            throw new BusinessException(GlobalErrorCode.FORBIDDEN);
        }

        // 1. 하위 데이터 벌크 삭제 (순서 중요: Pet -> Detail)
        transactionDetailPetRepository.deleteByTransactionId(transactionId);
        transactionDetailRepository.deleteByTransactionId(transactionId);

        transaction.resetClassification();
    }


}
