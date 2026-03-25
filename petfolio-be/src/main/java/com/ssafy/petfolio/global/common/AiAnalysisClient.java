package com.ssafy.petfolio.global.common;

import com.ssafy.petfolio.domain.transaction.dto.request.AiAnalyzeRequest;
import com.ssafy.petfolio.domain.transaction.dto.request.AiFeedbackRequest;
import com.ssafy.petfolio.domain.transaction.dto.response.AiAnalyzeResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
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

    // 💡 분석 요청 메서드
    public AiAnalyzeResponse analyzeTransaction(AiAnalyzeRequest request) {
        log.info("🤖 AI 서버로 분석 요청: 가맹점 [{}], 금액 [{}]", request.merchantName(), request.amount());

        try {
            return restClient.post()
                    .uri("/ai/analyze")
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(request)
                    .retrieve()
                    .body(AiAnalyzeResponse.class);
        } catch (Exception e) {
            log.error("🚨 AI 서버 분석 요청 실패! transactionId: {}", request.transactionId(), e);
            // AI 서버가 뻗어도 우리 메인 동기화 로직이 뻗으면 안 됨!
            return new AiAnalyzeResponse(request.transactionId(), false, null, List.of());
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
                    .toBodilessEntity(); // 응답 바디 무시!
        } catch (Exception e) {
            log.error("🚨 AI 서버 피드백 전송 실패! (서비스 흐름엔 영향 없음) txId: {}", request.transactionId(), e);
        }
    }
}
