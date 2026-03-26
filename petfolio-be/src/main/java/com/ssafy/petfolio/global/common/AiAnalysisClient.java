package com.ssafy.petfolio.global.common;

import com.ssafy.petfolio.domain.transaction.dto.request.AiAnalyzeRequest;
import com.ssafy.petfolio.domain.transaction.dto.request.AiBatchAnalyzeRequest;
import com.ssafy.petfolio.domain.transaction.dto.request.AiFeedbackRequest;
import com.ssafy.petfolio.domain.transaction.dto.response.AiAnalyzeResponse;
import com.ssafy.petfolio.domain.transaction.dto.response.AiBatchAnalyzeResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;

@Slf4j
@Component
public class AiAnalysisClient {

    private final RestClient restClient;

    public AiAnalysisClient(@Value("${ai.server.url}") String aiServerUrl) {
        this.restClient = RestClient.builder()
                .baseUrl(aiServerUrl)
                .build();
    }

    public List<AiAnalyzeResponse> analyzeTransactionBatch(AiBatchAnalyzeRequest request) {
        log.info("🤖 AI 서버로 배치 분석 요청: 총 {}건", request.transactions().size());

        try {
            return restClient.post()
                    .uri("/ai/analyze/batch")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(request)
                    .retrieve()
                    .body(new ParameterizedTypeReference<List<AiAnalyzeResponse>>() {}); // ParameterizedTypeReference로 List<AiBatchAnalyzeResponse> 타입 명시
        } catch (Exception e) {
            log.error("🚨 AI 서버 배치 분석 요청 실패!", e);
            return List.of();
        }
    }

    public void sendFeedback(AiFeedbackRequest request) {
        log.info("🤖 AI 서버로 피드백 전송: 가맹점 [{}]", request.merchantName());
        try {
            restClient.post()
                    .uri("/ai/feedback")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(request)
                    .retrieve()
                    .toBodilessEntity();
        } catch (Exception e) {
            log.error("🚨 AI 서버 피드백 전송 실패! txId: {}", request.transactionId(), e);
        }
    }
}
