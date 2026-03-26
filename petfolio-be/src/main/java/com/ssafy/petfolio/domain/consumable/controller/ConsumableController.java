package com.ssafy.petfolio.domain.card.projection.consumable.controller;

import com.ssafy.petfolio.domain.card.projection.consumable.dto.request.ConsumableRegisterRequest;
import com.ssafy.petfolio.domain.card.projection.consumable.dto.request.ConsumableUpdateRequest;
import com.ssafy.petfolio.domain.card.projection.consumable.dto.response.ConsumableDetailResponse;
import com.ssafy.petfolio.domain.card.projection.consumable.dto.response.ConsumableListResponse;
import com.ssafy.petfolio.domain.card.projection.consumable.dto.response.ConsumableRegisterResponse;
import com.ssafy.petfolio.domain.card.projection.consumable.service.ConsumableService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.security.auth.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;


import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "Consumable", description = "도감(소비재) API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/consumables")
public class ConsumableController {

    private final ConsumableService consumableService;

    @PostMapping
    public ResponseEntity<ApiResponse<ConsumableRegisterResponse>> createConsumable(
            @AuthenticationPrincipal CustomUserDetails user,
            @RequestBody ConsumableRegisterRequest request) {

        ConsumableRegisterResponse response = consumableService.createConsumable(user.getUserId(), request);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.CONSUMABLE_CREATE_SUCCESS, response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<ConsumableListResponse>>> getConsumables(
            @AuthenticationPrincipal CustomUserDetails user) {

        List<ConsumableListResponse> response = consumableService.getConsumables(user.getUserId());
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.CONSUMABLE_INFO_READ_SUCCESS, response));

    }

    @GetMapping("/{consumableId}")
    public ResponseEntity<ApiResponse<ConsumableDetailResponse>> getConsumableDetail(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Integer consumableId
    ) {
        ConsumableDetailResponse response = consumableService.getConsumableDetail(user.getUserId(), consumableId);
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.CONSUMABLE_INFO_DETAIL_READ_SUCCESS, response));

    }

    @PatchMapping("/{consumableId}")
    public ResponseEntity<ApiResponse<Void>> updateConsumable(
            @PathVariable Integer consumableId,
            @RequestBody ConsumableUpdateRequest request,
            @AuthenticationPrincipal CustomUserDetails user
    ) {
        consumableService.updateConsumable(user.getUserId(), consumableId, request);
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.CONSUMABLE_UPDATE_SUCCESS));
    }

    @DeleteMapping("/{consumableId}")
    public ResponseEntity<ApiResponse<Void>> deleteConsumable(
            @PathVariable Integer consumableId,
            @AuthenticationPrincipal CustomUserDetails user
    ) {
        consumableService.deleteConsumable(user.getUserId(), consumableId);
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.CONSUMABLE_DELETE_SUCCESS));
    }
}
