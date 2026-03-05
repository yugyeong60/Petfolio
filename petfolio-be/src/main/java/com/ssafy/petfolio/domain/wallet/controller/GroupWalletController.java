package com.ssafy.petfolio.domain.wallet.controller;

import com.ssafy.petfolio.domain.wallet.service.GroupWalletService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/group-wallets")
public class GroupWalletController {

    private final GroupWalletService groupWalletService;

    @PostMapping
    public ApiResponse<Void> create() {
        groupWalletService.create();
        return ApiResponse.success(GlobalSuccessCode.CREATED);
    }

    @GetMapping("/{id}")
    public ApiResponse<Void> read(@PathVariable Integer id) {
        groupWalletService.read(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @PatchMapping("/{id}")
    public ApiResponse<Void> update(@PathVariable Integer id) {
        groupWalletService.update(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Integer id) {
        groupWalletService.delete(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }
}
