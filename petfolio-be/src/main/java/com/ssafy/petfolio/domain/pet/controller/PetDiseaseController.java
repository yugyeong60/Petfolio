package com.ssafy.petfolio.domain.pet.controller;

import com.ssafy.petfolio.domain.pet.service.PetDiseaseService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/pet-diseases")
public class PetDiseaseController {

    private final PetDiseaseService petDiseaseService;

    @PostMapping
    public ApiResponse<Void> create() {
        petDiseaseService.create();
        return ApiResponse.success(GlobalSuccessCode.CREATED);
    }

    @GetMapping("/{id}")
    public ApiResponse<Void> read(@PathVariable Integer id) {
        petDiseaseService.read(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @PatchMapping("/{id}")
    public ApiResponse<Void> update(@PathVariable Integer id) {
        petDiseaseService.update(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Integer id) {
        petDiseaseService.delete(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }
}
