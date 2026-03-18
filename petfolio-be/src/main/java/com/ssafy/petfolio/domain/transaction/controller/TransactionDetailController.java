package com.ssafy.petfolio.domain.transaction.controller;

import com.ssafy.petfolio.domain.transaction.dto.request.TransactionBulkClassifyRequest;
import com.ssafy.petfolio.domain.transaction.dto.response.TransactionClassifyResponse;
import com.ssafy.petfolio.domain.transaction.service.TransactionDetailService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/transactions")
@RequiredArgsConstructor
public class TransactionDetailController {

    private final TransactionDetailService transactionDetailService;

    @PostMapping("/{transactionId}/details")
    public ResponseEntity<ApiResponse<Void>> classifyTransaction(
            @RequestParam Integer userId,
            @PathVariable Long transactionId,
            @Valid @RequestBody TransactionBulkClassifyRequest request) {

        // 벌크 분류 서비스 로직 호출
        transactionDetailService.bulkClassifyTransaction(userId, transactionId, request);

        // 생성 성공 응답 반환
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.TRANSACTION_DETAIL_CREATED));
    }

    //  PUT: 기존 분류 수정
    @PutMapping("/{transactionId}/details")
    public ResponseEntity<ApiResponse<Void>> updateClassifyTransaction(
            @RequestParam Integer userId,
            @PathVariable Long transactionId,
            @Valid @RequestBody TransactionBulkClassifyRequest request) {

        // PUT 전용 서비스 로직 호출
        transactionDetailService.updateClassifyTransaction(userId, transactionId, request);

        // 수정 완료 응답
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.TRANSACTION_DETAIL_UPDATED));
    }

    @GetMapping("/{transactionId}/details")
    public ResponseEntity<ApiResponse<TransactionClassifyResponse>> getClassifyTransaction(
            @PathVariable Long transactionId) {

        TransactionClassifyResponse response = transactionDetailService.getClassifyTransaction(transactionId);
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS, response));
    }

}