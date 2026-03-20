package com.ssafy.petfolio.domain.pet.controller;


import com.ssafy.petfolio.domain.pet.dto.request.PetRegisterRequest;
import com.ssafy.petfolio.domain.pet.dto.request.PetUpdateRequest;
import com.ssafy.petfolio.domain.pet.dto.response.PetCategoryImageCheckResponse;
import com.ssafy.petfolio.domain.pet.dto.response.PetDetailResponse;
import com.ssafy.petfolio.domain.pet.dto.response.PetInfoResponse;
import com.ssafy.petfolio.domain.pet.dto.response.PetRegisterResponse;
import com.ssafy.petfolio.domain.pet.dto.request.gpu.GpuAnswerRequest;
import com.ssafy.petfolio.domain.pet.dto.response.gpu.GpuRedisCheckResponse;
import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.pet.service.PetService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.security.auth.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "Pet", description = "반려동물 관리 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/pets")
public class PetController {

    private final PetService petService;

    @Operation(summary = "반려동물 등록", description = "사용자의 반려동물을 등록합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공")})
    @PostMapping
    public ResponseEntity<ApiResponse<List<PetRegisterResponse>>> createPet(
            @RequestBody List<PetRegisterRequest> requests,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        List<Pet> pets = petService.registerPet(requests, userDetails.getUserId());

        List<PetRegisterResponse> responseList = pets.stream()
            .map(PetRegisterResponse::from)
            .collect(Collectors.toList());

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.PET_CREATE_SUCCESS, responseList));
    }

    @Operation(summary = "사용자 반려동물 목록 조회", description = "사용자가 등록한 반려동물 목록을 조회합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공")})
    @GetMapping
    public ResponseEntity<ApiResponse<List<PetInfoResponse>>> getPets(
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        List<PetInfoResponse> pets = petService.getPetsByUserId(userDetails.getUserId());

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.PET_INFO_READ_SUCCESS,
                pets));
    }

    @Operation(summary = "반려동물 상세 조회", description = "특정 반려동물의 상세 정보를 조회합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공")})
    @GetMapping("/{petId}")
    public ResponseEntity<ApiResponse<PetDetailResponse>> getPetDetail(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Integer petId
    ) {
        PetDetailResponse pet = petService.getPetDetail(petId, userDetails.getUserId());

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.PET_INFO_DETAIL_READ_SUCCESS
                , pet));
    }

    @Operation(summary = "반려동물 정보 수정", description = "특정 반려동물의 정보를 수정합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공")})
    @PatchMapping("/{petId}")
    public ResponseEntity<ApiResponse<Void>> updatePetDetail(
            @PathVariable Integer petId,
            @RequestBody PetUpdateRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails
            ) {

        petService.updatePetDetail(request, petId, userDetails.getUserId());

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.PET_INFO_DETAIL_UPDATE_SUCCESS));
    }

    @Operation(summary = "반려동물 삭제", description = "선택한 반려동물을 삭제합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공")})
    @DeleteMapping("/{petId}")
    public ResponseEntity<ApiResponse<Void>> deletePet(
            @PathVariable Integer petId,
            @AuthenticationPrincipal CustomUserDetails user
    ) {
        petService.deletePet(petId, user.getUserId());

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.PET_DELETE_SUCCESS));
    }

    @PostMapping("/{petId}/character")
    public ResponseEntity<ApiResponse<PetCategoryImageCheckResponse>> requestCharacterGeneration(@PathVariable Integer petId) {

        PetCategoryImageCheckResponse response = petService.createJob(petId);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.JOB_PENDING_SUCCESS, response));
    }

    //gpu
    @GetMapping("/jobs/pending")
    public ResponseEntity<ApiResponse<GpuRedisCheckResponse>> getPendingJob() {

        GpuRedisCheckResponse jobData = petService.getPendingJob();

        if (jobData == null) {
            return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.JOB_NO_CONTENT));
        }

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.JOB_SUCCESS, jobData));
    }

    @PostMapping("/jobs/{jobId}/complete")
    public ResponseEntity<Void> completeJob(
        @PathVariable String jobId,
        @RequestBody GpuAnswerRequest requestDto) {

        if ("SUCCESS".equals(requestDto.getStatus())) {
            petService.completeJob(jobId, requestDto);
        } else {
            // 실패했을 경우의 예외 처리 (재시도 로직 등)
             System.out.println("GPU 작업 실패: " + jobId);
        }

        return ResponseEntity.ok().build();
    }



}
