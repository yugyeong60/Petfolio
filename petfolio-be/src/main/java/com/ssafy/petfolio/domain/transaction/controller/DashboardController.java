package com.ssafy.petfolio.domain.transaction.controller;

import com.ssafy.petfolio.domain.transaction.dto.response.*;
import com.ssafy.petfolio.domain.transaction.service.DashboardService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.security.auth.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "대시보드 API", description = "그룹 내 지출 통계 및 랭킹을 제공합니다.")
@RestController
@RequestMapping("/api/v1/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @Operation(summary = "이번 달 그룹원 결제 랭킹 조회", description = "그룹원들의 이번 달 총 지출 금액을 랭킹과 함께 내림차순으로 조회합니다.")
    @GetMapping("/members/rank")
    public ResponseEntity<ApiResponse<List<MemberRankResponse>>> getMemberRankings(
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        List<MemberRankResponse> response = dashboardService.getMemberRankings(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.DASHBOARD_READ_SUCCESS, response));
    }

    @Operation(summary = "특정 달 카테고리 및 펫별 통계 조회", description = "선택한 월의 카테고리별, 펫별 지출 및 공통 지출 합계를 조회합니다.")
    @GetMapping("/monthly/summary")
    public ResponseEntity<ApiResponse<GroupMonthlySummaryResponse>> getMonthlySummary(
            @RequestParam("year") int year,
            @RequestParam("month") int month,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        GroupMonthlySummaryResponse response = dashboardService.getMonthlySummary(userDetails.getUserId(), year, month);
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.DASHBOARD_READ_SUCCESS, response));
    }

    @Operation(summary = "특정 달 펫별 상세 지출 조회", description = "특정 달의 펫별 총 지출과, 그 안에서의 카테고리별 세부 지출 내역을 계층형으로 조회합니다.")
    @GetMapping("/monthly/pets-detail")
    public ResponseEntity<ApiResponse<List<PetDetailExpenseResponse>>> getPetDetailExpenses(
            @RequestParam("year") int year,
            @RequestParam("month") int month,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        List<PetDetailExpenseResponse> response = dashboardService.getPetDetailExpenses(userDetails.getUserId(), year, month);
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.DASHBOARD_READ_SUCCESS, response));
    }

    @Operation(summary = "특정 펫 지출 vs 동일 견종/묘종 평균 비교", description = "선택한 펫의 지출을 전체 유저의 동일 견종/묘종 평균 지출과 비교합니다.")
    @GetMapping("/monthly/compare/pets/{petId}")
    public ResponseEntity<ApiResponse<PetPercentileResponse>> getPetCompareStats(
            @PathVariable("petId") Integer petId,
            @RequestParam("year") int year,
            @RequestParam("month") int month,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        PetPercentileResponse response = dashboardService.getPetCompareStats(userDetails.getUserId(), year, month, petId);
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.DASHBOARD_READ_SUCCESS, response));
    }
}
