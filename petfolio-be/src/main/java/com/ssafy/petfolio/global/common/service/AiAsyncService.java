package com.ssafy.petfolio.global.common.service;

import com.ssafy.petfolio.domain.transaction.dto.request.AiBatchAnalyzeRequest;
import com.ssafy.petfolio.domain.transaction.dto.request.AiFeedbackRequest;
import com.ssafy.petfolio.domain.transaction.dto.response.AiAnalyzeResponse;
import com.ssafy.petfolio.domain.transaction.entity.Category;
import com.ssafy.petfolio.domain.transaction.entity.Transaction;
import com.ssafy.petfolio.domain.transaction.repository.CategoryRepository;
import com.ssafy.petfolio.domain.transaction.repository.TransactionRepository;
import com.ssafy.petfolio.global.common.AiAnalysisClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AiAsyncService {

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final AiAnalysisClient aiAnalysisClient;

    @Async
    public void sendFeedbackAsync(Transaction tx, String userUuid, Boolean predictedIsPet, List<AiFeedbackRequest.FinalTag> finalTags) {
        AiFeedbackRequest request = new AiFeedbackRequest(
                tx.getTransactionUniqueNo(), userUuid, tx.getMerchantName(),
                tx.getAmount(), predictedIsPet, true, finalTags
        );
        aiAnalysisClient.sendFeedback(request);
    }

    @Async
    @Transactional // 백그라운드에서 별도 DB 트랜잭션 열기
    public void processAiBatchAnalysis(AiBatchAnalyzeRequest aiRequest, List<Long> savedTransactionIds) {
        log.info("🤖 [Async] 백그라운드 AI 배치 분석 시작... (대상: {}건)", aiRequest.transactions().size());

        try {
            // 1. AI 서버 통신
            List<AiAnalyzeResponse> aiResponses = aiAnalysisClient.analyzeTransactionBatch(aiRequest);
            if (aiResponses.isEmpty()) return;

            Map<String, AiAnalyzeResponse> aiResultMap = aiResponses.stream()
                    .collect(Collectors.toMap(AiAnalyzeResponse::transactionId, res -> res));

            Map<Integer, Category> categoryMap = categoryRepository.findAll().stream()
                    .collect(Collectors.toMap(Category::getId, c -> c));

            // 2. 미분류 트랜잭션 조회 및 업데이트
            List<Transaction> transactionsToUpdate = transactionRepository.findAllById(savedTransactionIds);

            for (Transaction tx : transactionsToUpdate) {
                AiAnalyzeResponse aiRes = aiResultMap.get(tx.getTransactionUniqueNo());

                if (aiRes != null) {
                    boolean isPet = Boolean.TRUE.equals(aiRes.isPet());
                    Category mappedCategory = null;

                    if (isPet && aiRes.primaryTag() != null) {
                        mappedCategory = categoryMap.get(aiRes.primaryTag());
                    }

                    tx.updateAiAnalysisResult(isPet, mappedCategory);
                } else {
                    tx.updateAiAnalysisResult(false, null);
                }
            }
            log.info("✅ [Async] AI 카테고리 자동 분류 완료! (업데이트: {}건)", transactionsToUpdate.size());
        } catch (Exception e) {
            log.error("🚨 [Async] AI 배치 분석 중 에러 발생!", e);
        }
    }
}
