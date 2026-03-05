package com.ssafy.petfolio.domain.consumable.controller;

import com.ssafy.petfolio.domain.consumable.service.PetConsumableService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/pet-consumables")
public class PetConsumableController {

    private final PetConsumableService petConsumableService;

    @PostMapping
    public ApiResponse<Void> create() {
        petConsumableService.create();
        return ApiResponse.success(GlobalSuccessCode.CREATED);
    }

    @GetMapping("/{id}")
    public ApiResponse<Void> read(@PathVariable Integer id) {
        petConsumableService.read(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @PatchMapping("/{id}")
    public ApiResponse<Void> update(@PathVariable Integer id) {
        petConsumableService.update(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Integer id) {
        petConsumableService.delete(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }
}
