package com.ssafy.petfolio.domain.dev.controller;

import com.ssafy.petfolio.domain.dev.service.DevMockService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Profile;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "DevMock", description = "개발용 목데이터 생성 API")
@Profile({"local"})
@RestController
@RequestMapping("/api/v1/dev/mock")
@RequiredArgsConstructor
public class DevMockController {

    private final DevMockService devMockService;

    @Operation(summary = "목 결제 내역 생성", description = "가상의 결제 내역을 지정된 개수만큼 생성합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "생성 성공")})
    @PostMapping("/transactions")
    public ResponseEntity<ApiResponse<Void>> createMockTransactions(
            @RequestParam Integer userId,
            @RequestParam Integer cardId,
            @RequestParam(defaultValue = "10") int count) {

        devMockService.generateMockTransactions(userId, cardId, count);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS));
    }

    @Operation(summary = "목 가맹점 생성", description = "기본 가맹점 데이터들을 생성합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "생성 성공")})
    @PostMapping("/merchants")
    public ResponseEntity<ApiResponse<Void>> createMockMerchants() {
        devMockService.createMockMerchants();

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS));
    }
}
