package com.ssafy.petfolio.global.common.service;

import com.ssafy.petfolio.domain.transaction.dto.request.AiFeedbackRequest;
import com.ssafy.petfolio.domain.transaction.entity.Transaction;
import com.ssafy.petfolio.global.common.AiAnalysisClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class AiAsyncService {

    private final AiAnalysisClient aiAnalysisClient;

    @Async
    public void sendFeedbackAsync(
            Transaction tx,
            String userUuid,
            Boolean predictedIsPet,
            List<AiFeedbackRequest.FinalTag> finalTags) {

        AiFeedbackRequest request = new AiFeedbackRequest(
                tx.getTransactionUniqueNo(),
                userUuid,
                tx.getMerchantName(),
                tx.getAmount(),
                predictedIsPet,
                true,
                finalTags
        );

        aiAnalysisClient.sendFeedback(request);
    }
}
