package com.ssafy.petfolio.domain.wallet.controller;

import com.ssafy.petfolio.domain.wallet.service.SavingGoalService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/saving-goals")
public class SavingGoalController {

    private final SavingGoalService savingGoalService;

    @PostMapping
    public ApiResponse<Void> create() {
        savingGoalService.create();
        return ApiResponse.success(GlobalSuccessCode.CREATED);
    }

    @GetMapping("/{id}")
    public ApiResponse<Void> read(@PathVariable Integer id) {
        savingGoalService.read(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @PatchMapping("/{id}")
    public ApiResponse<Void> update(@PathVariable Integer id) {
        savingGoalService.update(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Integer id) {
        savingGoalService.delete(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }
}
