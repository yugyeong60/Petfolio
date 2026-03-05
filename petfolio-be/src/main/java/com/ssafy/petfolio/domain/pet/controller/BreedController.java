package com.ssafy.petfolio.domain.pet.controller;

import com.ssafy.petfolio.domain.pet.service.BreedService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/breeds")
public class BreedController {

    private final BreedService breedService;

    @PostMapping
    public ApiResponse<Void> create() {
        breedService.create();
        return ApiResponse.success(GlobalSuccessCode.CREATED);
    }

    @GetMapping("/{id}")
    public ApiResponse<Void> read(@PathVariable Integer id) {
        breedService.read(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @PatchMapping("/{id}")
    public ApiResponse<Void> update(@PathVariable Integer id) {
        breedService.update(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Integer id) {
        breedService.delete(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }
}
