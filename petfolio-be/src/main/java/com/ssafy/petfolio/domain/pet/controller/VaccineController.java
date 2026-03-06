package com.ssafy.petfolio.domain.pet.controller;

import com.ssafy.petfolio.domain.pet.service.VaccineService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/vaccines")
public class VaccineController {

    private final VaccineService vaccineService;

    @PostMapping
    public ApiResponse<Void> create() {
        vaccineService.create();
        return ApiResponse.success(GlobalSuccessCode.CREATED);
    }

    @GetMapping("/{id}")
    public ApiResponse<Void> read(@PathVariable Integer id) {
        vaccineService.read(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @PatchMapping("/{id}")
    public ApiResponse<Void> update(@PathVariable Integer id) {
        vaccineService.update(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Integer id) {
        vaccineService.delete(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }
}
