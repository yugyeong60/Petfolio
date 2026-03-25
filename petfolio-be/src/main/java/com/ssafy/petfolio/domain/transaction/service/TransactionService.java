package com.ssafy.petfolio.domain.transaction.service;

import com.ssafy.petfolio.domain.transaction.dto.request.AiAnalyzeRequest;
import com.ssafy.petfolio.domain.transaction.dto.request.UpdatePetExpenseRequest;
import com.ssafy.petfolio.domain.transaction.dto.response.AiAnalyzeResponse;
import com.ssafy.petfolio.domain.transaction.dto.response.TransactionSimpleResponse;
import com.ssafy.petfolio.domain.transaction.entity.Category;
import com.ssafy.petfolio.domain.transaction.entity.Transaction;
import com.ssafy.petfolio.domain.transaction.repository.CategoryRepository;
import com.ssafy.petfolio.domain.transaction.repository.TransactionRepository;
import com.ssafy.petfolio.domain.user.dto.response.SsafyTransactionHistoryResponse;
import com.ssafy.petfolio.domain.card.entity.Card;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.card.repository.CardRepository;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.AiAnalysisClient;
import com.ssafy.petfolio.global.common.SsafyApiClient;
import com.ssafy.petfolio.global.common.dto.SliceResponse;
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
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class TransactionService {

    private final UserRepository userRepository;
    private final CardRepository cardRepository;
    private final TransactionRepository transactionRepository;
    private final SsafyApiClient ssafyApiClient;
    private final AiAnalysisClient aiAnalysisClient;
    private final CategoryRepository categoryRepository;

    @Transactional
    public int syncTransactions(Integer userId, Integer cardId) {
        // StopWatch 시작
        StopWatch stopWatch = new StopWatch("Transaction Sync Task - User: " + userId);

        stopWatch.start("1. 기초 데이터 조회 (DB)");
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));
        Card card = cardRepository.findById(cardId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.CARD_NOT_FOUND));
        String userKey = user.getUserTokens();

        // 카테고리 캐싱 (이것도 전체 조회라 데이터 많으면 측정해봐야 함)
        Map<Integer, Category> categoryMap = categoryRepository.findAll().stream()
                .collect(Collectors.toMap(Category::getId, c -> c));
        stopWatch.stop();

        stopWatch.start("2. SSAFY API 외부 호출");
        String startDate = LocalDate.now().minusMonths(1).format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String endDate = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));

        SsafyTransactionHistoryResponse response = ssafyApiClient.getTransactionHistory(
                userKey, card.getCardNo(), card.getCvc(), startDate, endDate
        );
        List<SsafyTransactionHistoryResponse.TransactionDto> ssafyTransactions = response.getRec().getTransactionList();
        stopWatch.stop();

        if (ssafyTransactions == null || ssafyTransactions.isEmpty()) {
            log.info("[Sync] 새로 동기화할 결제 내역이 없습니다. 총 소요시간: {}ms", stopWatch.getTotalTimeMillis());
            return 0;
        }

        stopWatch.start("3. 기존 내역 필터링 및 AI 분석 루프");
        Set<String> existingUniqueNos = new HashSet<>(transactionRepository.findTransactionUniqueNosByCardId(cardId));

        List<Transaction> newTransactions = ssafyTransactions.stream()
                .filter(tx -> !existingUniqueNos.contains(tx.getTransactionUniqueNo()))
                .map(tx -> {
                    // 루프 내부 AI 호출 시간은 너무 많아질 수 있으니 개별 로깅은 지양하고 전체 루프 시간으로 측정
                    AiAnalyzeRequest aiReq = new AiAnalyzeRequest(
                            tx.getTransactionUniqueNo(),
                            user.getId().toString(),
                            tx.getMerchantName(),
                            Long.valueOf(tx.getTransactionBalance())
                    );

                    AiAnalyzeResponse aiRes = aiAnalysisClient.analyzeTransaction(aiReq);

                    Category mappedCategory = null;
                    if (aiRes.isPet() && aiRes.primaryTag() != null) {
                        mappedCategory = categoryMap.get(aiRes.primaryTag());
                    }

                    return Transaction.builder()
                            .card(card)
                            .amount(Long.valueOf(tx.getTransactionBalance()))
                            .transactionUniqueNo(tx.getTransactionUniqueNo())
                            .isPetExpense(aiRes.isPet())
                            .isClassified(false)
                            .category(mappedCategory)
                            .merchantName(tx.getMerchantName())
                            .transactionDate(LocalDateTime.parse(
                                    tx.getTransactionDate() + tx.getTransactionTime(),
                                    DateTimeFormatter.ofPattern("yyyyMMddHHmmss")))
                            .build();
                })
                .toList();
        stopWatch.stop();

        stopWatch.start("4. DB 최종 저장 (saveAll)");
        if (!newTransactions.isEmpty()) {
            transactionRepository.saveAll(newTransactions);
        }
        stopWatch.stop();

        // 전체 리포트 출력
        log.info(stopWatch.prettyPrint());
        log.info("[Sync] 총 {}건 완료. 전체 소요 시간: {}s", newTransactions.size(), stopWatch.getTotalTimeSeconds());

        return newTransactions.size();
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
                        t.getIsClassified()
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

        transaction.updatePetExpense(request.isPetExpense());
    }

}
