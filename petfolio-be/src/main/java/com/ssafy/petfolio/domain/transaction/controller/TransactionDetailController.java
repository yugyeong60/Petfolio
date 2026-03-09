package com.ssafy.petfolio.domain.transaction.controller;

import com.ssafy.petfolio.domain.transaction.service.TransactionDetailService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/transaction-details")
public class TransactionDetailController {

    private final TransactionDetailService transactionDetailService;

    @PostMapping
    public ApiResponse<Void> create() {
        transactionDetailService.create();
        return ApiResponse.success(GlobalSuccessCode.CREATED);
    }

    @GetMapping("/{id}")
    public ApiResponse<Void> read(@PathVariable Long id) {
        transactionDetailService.read(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @PatchMapping("/{id}")
    public ApiResponse<Void> update(@PathVariable Long id) {
        transactionDetailService.update(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        transactionDetailService.delete(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }
}
