package com.ssafy.petfolio.domain.transaction.controller;

import com.ssafy.petfolio.domain.transaction.dto.request.UpdatePetExpenseRequest;
import com.ssafy.petfolio.domain.transaction.dto.response.TransactionSimpleResponse;
import com.ssafy.petfolio.domain.transaction.service.TransactionService;
import com.ssafy.petfolio.global.common.dto.SliceResponse;
import com.ssafy.petfolio.global.common.dto.SyncTransactionResponse;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.common.service.SseService;
import com.ssafy.petfolio.global.security.auth.CustomUserDetails;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;


@Tag(name = "Transaction", description = "거래 내역(가계부) API")
@RestController
@RequestMapping("/api/v1/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;
    private final SseService sseService;

    @Operation(summary = "거래 내역 동기화", description = "카드사로부터 사용자의 결제 내역을 동기화합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공")})
    @PostMapping("/sync")
    public ResponseEntity<ApiResponse<SyncTransactionResponse>> syncTransactions(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam Integer cardId) {

        // 동기화 서비스 호출
        SyncTransactionResponse response = transactionService.syncTransactions(userDetails.getUserId(), cardId);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.CARD_LINK_SUCCESS, response));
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

    @Operation(summary = "결제 동기화 작업 상태 SSE 구독", description = "동기화 API 호출 후 반환된 jobId로 AI 분류 완료 상태를 구독합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "구독 성공")})
    @GetMapping(value = "/sync/{jobId}/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public ResponseEntity<SseEmitter> subscribeToSyncJob(@PathVariable String jobId) {

        // 기존 Pet 쪽에서 쓰던 기본 타임아웃(DEFAULT_TIMEOUT) 적용된 메서드 호출
        SseEmitter emitter = sseService.subscribe(jobId);

        return ResponseEntity.ok()
                .header("X-Accel-Buffering", "no")    // 핵심: Nginx 버퍼링 무시
                .header("Cache-Control", "no-cache")  // 캐싱 방지
                .header("Connection", "keep-alive")   // 지속적인 연결 명시
                .body(emitter);
    }
}
