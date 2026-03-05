package com.ssafy.petfolio.domain.user.controller;

import com.ssafy.petfolio.domain.user.service.PetGroupService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/pet-groups")
public class PetGroupController {

    private final PetGroupService petGroupService;

    @PostMapping
    public ApiResponse<Void> create() {
        petGroupService.create();
        return ApiResponse.success(GlobalSuccessCode.CREATED);
    }

    @GetMapping("/{id}")
    public ApiResponse<Void> read(@PathVariable Integer id) {
        petGroupService.read(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @PatchMapping("/{id}")
    public ApiResponse<Void> update(@PathVariable Integer id) {
        petGroupService.update(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Integer id) {
        petGroupService.delete(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }
}
