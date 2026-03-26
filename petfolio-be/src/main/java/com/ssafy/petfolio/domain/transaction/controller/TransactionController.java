package com.ssafy.petfolio.domain.transaction.controller;

import com.ssafy.petfolio.domain.transaction.dto.request.UpdatePetExpenseRequest;
import com.ssafy.petfolio.domain.transaction.dto.response.TransactionSimpleResponse;
import com.ssafy.petfolio.domain.transaction.service.TransactionService;
import com.ssafy.petfolio.global.common.dto.SliceResponse;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.security.auth.CustomUserDetails;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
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

    @Operation(summary = "카드별 결제 내역 조회", description = "특정 카드의 결제 내역을 무한 스크롤로 조회합니다. (최신순 정렬 고정)")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "조회 성공")})
    @GetMapping("/{cardId}/transactions")
    public ResponseEntity<ApiResponse<SliceResponse<TransactionSimpleResponse>>> getCardTransactions(
            @PathVariable Integer cardId,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {

        Integer userId = userDetails.getUserId();

        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "transactionDate"));

        SliceResponse<TransactionSimpleResponse> response =
                transactionService.getTransactionsByCard(cardId, userId, pageRequest);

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

    @Operation(summary = "결제 내역 분류 초기화 (삭제)", description = "특정 결제 내역에 유저가 수동으로 매핑한 카테고리 및 펫 할당 데이터를 모두 삭제하고, 다시 '미분류' 상태로 되돌립니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "분류 초기화 성공")
    })
    @DeleteMapping("/{transactionId}/classifications")
    public ResponseEntity<ApiResponse<Void>> resetTransactionClassification(
            @PathVariable Long transactionId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        transactionService.resetTransactionClassification(userDetails.getUserId(), transactionId);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS));
    }

}
