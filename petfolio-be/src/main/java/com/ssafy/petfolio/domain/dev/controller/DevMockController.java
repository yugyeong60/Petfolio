package com.ssafy.petfolio.domain.dev.controller;

import com.ssafy.petfolio.domain.dev.service.DevMockService;
import com.ssafy.petfolio.domain.user.dto.response.MockCardCreateResponse;
import com.ssafy.petfolio.global.common.dto.MockTransactionCreateRequest;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.security.auth.CustomUserDetails;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "DevMock", description = "개발용 목데이터 생성 API")
@RestController
@RequestMapping("/api/v1/dev/mock")
@RequiredArgsConstructor
public class DevMockController {

    private final DevMockService devMockService;

    @Operation(summary = "목 결제 내역 생성", description = "가상의 결제 내역을 지정된 개수만큼 생성합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "생성 성공")})
    @PostMapping("/transactions")
    public ResponseEntity<ApiResponse<Void>> createMockTransactions(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestParam String cardNo,
            @RequestParam String cvc,
            @RequestParam(defaultValue = "5") @Min(1) @Max(10) int count) {

        devMockService.generateMockTransactions(userDetails.getUserId(), cardNo, cvc, count);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS));
    }

    @Operation(summary = "목 가맹점 생성", description = "기본 가맹점 데이터들을 생성합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "생성 성공")})
    @PostMapping("/merchants")
    public ResponseEntity<ApiResponse<Void>> createMockMerchants(
            @RequestParam String marketName
    ) {
        devMockService.createMockMerchants(marketName);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS));
    }

    @Operation(summary = "목(Mock) 계좌 및 카드 자동 발급", description = "SSAFY 금융망을 통해 유저의 계좌를 생성하고, 해당 계좌와 연결된 카드를 발급받아 번호와 CVC를 반환합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "발급 성공")})
    @PostMapping("/cards")
    public ResponseEntity<ApiResponse<MockCardCreateResponse>> createMockCard(
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        MockCardCreateResponse response = devMockService.createMockAccountAndCard(userDetails.getUserId());

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS, response));
    }

    @Operation(summary = "특정 카드 결제 생성 (개발용)", description = "SSAFY API를 호출하여 특정 카드로 강제 결제를 발생시킵니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "결제 생성 성공")
    })
    @PostMapping("/transactions/mock")
    public ResponseEntity<ApiResponse<Void>> createMockTransaction(
            // JWT나 세션에서 현재 로그인한 유저 ID를 가져오는 부분 (네 프로젝트 설정에 맞게 변경)
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody MockTransactionCreateRequest request
    ) {
        devMockService.createMockTransaction(userDetails.getUserId(), request);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS));
    }
}
