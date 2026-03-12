package com.ssafy.petfolio.domain.transaction.controller;

import com.ssafy.petfolio.domain.transaction.service.TransactionService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.common.response.code.SuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @PostMapping("/sync")
    public ResponseEntity<ApiResponse<Integer>> syncTransactions(
            @RequestParam Integer userId,
            @RequestParam Integer cardId) {

        // 동기화 서비스 호출
        int syncedCount = transactionService.syncTransactions(userId, cardId);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.CARD_LINK_SUCCESS, syncedCount));
    }
}