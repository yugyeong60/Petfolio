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
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AiAsyncService {

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final SseService sseService;
    private final AiAnalysisClient aiAnalysisClient;

    @Async
    public void sendFeedbackAsync(Transaction tx, String userUuid, Boolean predictedIsPet, List<AiFeedbackRequest.FinalTag> finalTags) {
        AiFeedbackRequest request = new AiFeedbackRequest(
                tx.getTransactionUniqueNo(),
                userUuid,
                tx.getMerchantName(),
                tx.getAmount(),
                tx.getTransactionDate().toLocalDate().toString(),
                predictedIsPet,
                true,
                finalTags
        );
        aiAnalysisClient.sendFeedback(request);
    }

    @Async
    @Transactional
    public void processAiBatchAnalysis(AiBatchAnalyzeRequest aiRequest, List<Long> savedTransactionIds, String jobId) {
        log.info("🤖 [Async] 백그라운드 AI 배치 분석 시작... (jobId: {})", jobId);

        try {
            List<AiAnalyzeResponse> aiResponses = aiAnalysisClient.analyzeTransactionBatch(aiRequest);

            // 빈 리스트가 와도 return 하지 않고, 아래 로직을 태워서 기본값 처리를 유도함
            Map<String, AiAnalyzeResponse> aiResultMap = aiResponses.stream()
                    .collect(Collectors.toMap(AiAnalyzeResponse::transactionId, res -> res));

            Map<Integer, Category> categoryMap = categoryRepository.findAll().stream()
                    .collect(Collectors.toMap(Category::getId, c -> c));

            List<Transaction> transactionsToUpdate = transactionRepository.findAllById(savedTransactionIds);

            for (Transaction tx : transactionsToUpdate) {
                AiAnalyzeResponse aiRes = aiResultMap.get(tx.getTransactionUniqueNo());

                if (aiRes != null) {
                    boolean isPet = Boolean.TRUE.equals(aiRes.isPet());
                    Category mappedCategory = (isPet && aiRes.primaryTag() != null) ? categoryMap.get(aiRes.primaryTag()) : null;
                    tx.updateAiAnalysisResult(isPet, mappedCategory);
                } else {
                    // AI 응답이 비어있거나 누락된 건도 '분석 완료' 도장 찍어서 스피너 멈추게 함
                    tx.updateAiAnalysisResult(false, null);
                }
            }

            log.info("✅ [Async] AI 카테고리 자동 분류 완료! (업데이트: {}건)", transactionsToUpdate.size());

            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    log.info("📡 DB 커밋 완료. 프론트엔드로 리렌더링 SSE 이벤트 발송! (jobId: {})", jobId);

                    sseService.sendToClient(jobId, "AI_SYNC_COMPLETE", "Done");
                }
            });

        } catch (Exception e) {
            log.error("🚨 [Async] AI 배치 분석 중 에러 발생! (jobId: {})", jobId, e);
            sseService.sendToClient(jobId, "AI_SYNC_ERROR", "AI 분석 실패");
        }
    }
}
