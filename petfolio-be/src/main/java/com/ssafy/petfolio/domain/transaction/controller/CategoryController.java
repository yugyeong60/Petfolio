package com.ssafy.petfolio.domain.transaction.controller;

import com.ssafy.petfolio.domain.transaction.service.CategoryService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/categories")
public class CategoryController {

    private final CategoryService categoryService;

    @PostMapping
    public ApiResponse<Void> create() {
        categoryService.create();
        return ApiResponse.success(GlobalSuccessCode.CREATED);
    }

    @GetMapping("/{id}")
    public ApiResponse<Void> read(@PathVariable Integer id) {
        categoryService.read(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @PatchMapping("/{id}")
    public ApiResponse<Void> update(@PathVariable Integer id) {
        categoryService.update(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Integer id) {
        categoryService.delete(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }
}
