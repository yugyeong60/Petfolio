package com.ssafy.petfolio.domain.transaction.controller;

import com.ssafy.petfolio.domain.transaction.dto.UpdatePetExpenseRequest;
import com.ssafy.petfolio.domain.transaction.dto.response.TransactionSimpleResponse;
import com.ssafy.petfolio.domain.transaction.service.TransactionService;
import com.ssafy.petfolio.global.common.dto.SliceResponse;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.security.auth.CustomUserDetails;
import jakarta.validation.Valid;
import com.ssafy.petfolio.global.security.auth.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.data.domain.Pageable;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;


@Tag(name = "Transaction", description = "거래 내역(가계부) API")
@RestController
@RequestMapping("/api/v1/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @Operation(summary = "거래 내역 동기화", description = "카드사로부터 사용자의 결제 내역을 동기화합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공")})
    @PostMapping("/sync")
    public ResponseEntity<ApiResponse<Integer>> syncTransactions(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam Integer cardId) {

        // 동기화 서비스 호출
        int syncedCount = transactionService.syncTransactions(userDetails.getUserId(), cardId);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.CARD_LINK_SUCCESS, syncedCount));
    }

    @Operation(summary = "카드별 결제 내역 조회", description = "특정 카드의 결제 내역을 조회합니다. (페이징 지원)")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "조회 성공")})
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

    @Operation(summary = "반려동물 지출 예외 수정", description = "결제 내역의 반려동물 지출 여부를 수정합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "수정 성공")})
    @PatchMapping("/{transactionId}/pet-expense")
    public ResponseEntity<ApiResponse<Void>> updatePetExpense(
            @PathVariable Long transactionId,
            @Valid @RequestBody UpdatePetExpenseRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        transactionService.updatePetExpense(transactionId, userDetails.getUserId(), request);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS, null));
    }

}
