package com.ssafy.petfolio.domain.ledger.controller;

import com.ssafy.petfolio.domain.ledger.service.LedgerService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/ledgers")
public class LedgerController {

    private final LedgerService ledgerService;

    @PostMapping
    public ApiResponse<Void> create() {
        ledgerService.create();
        return ApiResponse.success(GlobalSuccessCode.CREATED);
    }

    @GetMapping("/{id}")
    public ApiResponse<Void> read(@PathVariable Long id) {
        ledgerService.read(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @PatchMapping("/{id}")
    public ApiResponse<Void> update(@PathVariable Long id) {
        ledgerService.update(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        ledgerService.delete(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }
}
