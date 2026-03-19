package com.ssafy.petfolio.domain.transaction.controller;

import com.ssafy.petfolio.domain.transaction.dto.response.CategoryResponse;
import com.ssafy.petfolio.domain.transaction.service.CategoryService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;

    @GetMapping
    public ResponseEntity<ApiResponse<List<CategoryResponse>>> getAllCategories() {
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS, categoryService.getAllCategories()));
    }
}
