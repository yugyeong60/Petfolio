package com.ssafy.petfolio.domain.dev.controller;

import com.ssafy.petfolio.domain.dev.service.DevMockService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Profile;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Profile({"local"})
@RestController
@RequestMapping("/api/v1/dev/mock")
@RequiredArgsConstructor
public class DevMockController {

    private final DevMockService devMockService;

    @PostMapping("/transactions")
    public ResponseEntity<ApiResponse<Void>> createMockTransactions(
            @RequestParam Integer userId,
            @RequestParam Integer cardId,
            @RequestParam(defaultValue = "10") int count) {

        devMockService.generateMockTransactions(userId, cardId, count);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS));
    }

    @PostMapping("/merchants")
    public ResponseEntity<ApiResponse<Void>> createMockMerchants() {
        devMockService.createMockMerchants();

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS));
    }
}