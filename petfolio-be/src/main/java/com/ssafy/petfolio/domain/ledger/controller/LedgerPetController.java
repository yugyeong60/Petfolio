package com.ssafy.petfolio.domain.ledger.controller;

import com.ssafy.petfolio.domain.ledger.service.LedgerPetService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/ledger-pets")
public class LedgerPetController {

    private final LedgerPetService ledgerPetService;

    @PostMapping
    public ApiResponse<Void> create() {
        ledgerPetService.create();
        return ApiResponse.success(GlobalSuccessCode.CREATED);
    }

    @GetMapping("/{id}")
    public ApiResponse<Void> read(@PathVariable Long id) {
        ledgerPetService.read(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @PatchMapping("/{id}")
    public ApiResponse<Void> update(@PathVariable Long id) {
        ledgerPetService.update(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        ledgerPetService.delete(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }
}
