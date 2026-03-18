package com.ssafy.petfolio.domain.transaction.controller;

import com.ssafy.petfolio.domain.transaction.dto.UpdatePetExpenseRequest;
import com.ssafy.petfolio.domain.transaction.dto.response.TransactionSimpleResponse;
import com.ssafy.petfolio.domain.transaction.service.TransactionService;
import com.ssafy.petfolio.global.common.dto.SliceResponse;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.security.auth.CustomUserDetails;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import org.springframework.data.domain.Pageable;

@RestController
@RequestMapping("/api/v1/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @PostMapping("/sync")
    public ResponseEntity<ApiResponse<Integer>> syncTransactions(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam Integer cardId) {

        // 동기화 서비스 호출
        int syncedCount = transactionService.syncTransactions(userDetails.getUserId(), cardId);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.CARD_LINK_SUCCESS, syncedCount));
    }

    @GetMapping("/{cardId}/transactions")
    public ResponseEntity<ApiResponse<SliceResponse<TransactionSimpleResponse>>> getCardTransactions(
            @PathVariable Integer cardId,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PageableDefault(size = 20, sort = "transactionDate", direction = Sort.Direction.DESC) Pageable pageable) {

        Integer userId = userDetails.getUserId();

        SliceResponse<TransactionSimpleResponse> response =
                transactionService.getTransactionsByCard(cardId, userId, pageable);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS, response));
    }

    @PatchMapping("/{transactionId}/pet-expense")
    public ResponseEntity<ApiResponse<Void>> updatePetExpense(
            @PathVariable Long transactionId,
            @Valid @RequestBody UpdatePetExpenseRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        transactionService.updatePetExpense(transactionId, userDetails.getUserId(), request);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS, null));
    }

}