package com.ssafy.petfolio.domain.transaction.controller;

import com.ssafy.petfolio.domain.auth.dto.request.ManualLedgerCreateRequest;
import com.ssafy.petfolio.domain.transaction.dto.request.TransactionBulkClassifyRequest;
import com.ssafy.petfolio.domain.transaction.dto.response.DailyLedgerDetailResponse;
import com.ssafy.petfolio.domain.transaction.dto.response.MonthlySummaryResponse;
import com.ssafy.petfolio.domain.transaction.dto.response.TransactionClassifyResponse;
import com.ssafy.petfolio.domain.transaction.service.TransactionDetailService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.security.auth.CustomUserDetails;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

import java.time.LocalDate;
import java.util.List;

@Tag(name = "TransactionDetail", description = "거래 상세분류 API")
@RestController
@RequestMapping("/api/v1/transactions")
@RequiredArgsConstructor
public class TransactionDetailController {

    private final TransactionDetailService transactionDetailService;

    @Operation(summary = "거래 분류 생성", description = "하나의 거래 내역을 여러 카테고리와 반려동물에게 분할하여 분류합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "생성 성공")})
    @PostMapping("/{transactionId}/details")
    public ResponseEntity<ApiResponse<Void>> classifyTransaction(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long transactionId,
            @Valid @RequestBody TransactionBulkClassifyRequest request) {

        transactionDetailService.bulkClassifyTransaction(userDetails.getUserId(), transactionId, request);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.TRANSACTION_DETAIL_CREATED));
    }

    @Operation(summary = "거래 분류 수정", description = "기존에 분류된 거래 내역의 상세 정보를 수정합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "수정 성공")})
    @PutMapping("/{transactionId}/details")
    public ResponseEntity<ApiResponse<Void>> updateClassifyTransaction(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Long transactionId,
            @Valid @RequestBody TransactionBulkClassifyRequest request) {

        transactionDetailService.updateClassifyTransaction(userDetails.getUserId(), transactionId, request);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.TRANSACTION_DETAIL_UPDATED));
    }

    @Operation(summary = "거래 분류 조회", description = "특정 거래 내역에 대한 상세 분류 정보를 조회합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "조회 성공")})
    @GetMapping("/{transactionId}/details")
    public ResponseEntity<ApiResponse<TransactionClassifyResponse>> getClassifyTransaction(
            @PathVariable Long transactionId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        TransactionClassifyResponse response = transactionDetailService.getClassifyTransaction(transactionId, userDetails.getUserId());

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS, response));
    }

    @Operation(summary = "일간 가계부 상세 내역 조회", description = "선택한 그룹의 특정 일자에 대한 상세 지출 내역을 조회합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "조회 성공")})
    @GetMapping("/ledger/daily")
    public ResponseEntity<ApiResponse<List<DailyLedgerDetailResponse>>> getDailyLedger(
            @RequestParam("date") @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate date,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        List<DailyLedgerDetailResponse> response = transactionDetailService.getDailyLedger(userDetails.getUserId(), date);
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS, response));
    }

    @Operation(summary = "월간 가계부 조회", description = "선택한 그룹의 특정 연월에 대한 전체 지출 요약과 일자별 소비 금액을 조회합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "조회 성공")})
    @GetMapping("/ledger/monthly/summary")
    public ResponseEntity<ApiResponse<MonthlySummaryResponse>> getMonthlySummary(
            @RequestParam("year") int year,
            @RequestParam("month") int month,
            @AuthenticationPrincipal CustomUserDetails userDetails) { // 토큰에서 유저 정보 추출

        MonthlySummaryResponse response = transactionDetailService.getMonthlySummary(userDetails.getUserId(), year, month);
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS, response));
    }

    @Operation(summary = "가계부 수동 등록", description = "현금 지갑을 이용해 지출 내역을 수동으로 등록합니다.")
    @PostMapping("/ledger/manual")
    public ResponseEntity<ApiResponse<Void>> createManualLedger(
            @Valid @RequestBody ManualLedgerCreateRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        transactionDetailService.createManualLedger(userDetails.getUserId(), request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(GlobalSuccessCode.CREATED, null));
    }

    @Operation(summary = "가계부 수동 삭제", description = "수동으로 등록한 지출 내역을 삭제합니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "삭제 성공")
    })
    @DeleteMapping("/ledger/manual/{transactionId}")
    public ResponseEntity<ApiResponse<Void>> deleteManualLedger(
            @PathVariable Long transactionId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        transactionDetailService.deleteManualLedger(userDetails.getUserId(), transactionId);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS));
    }
}
