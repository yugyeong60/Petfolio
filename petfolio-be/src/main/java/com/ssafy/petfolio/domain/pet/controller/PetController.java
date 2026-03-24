package com.ssafy.petfolio.domain.pet.controller;

import com.ssafy.petfolio.domain.pet.dto.request.PetRegisterRequest;
import com.ssafy.petfolio.domain.pet.dto.request.PetUpdateRequest;
import com.ssafy.petfolio.domain.pet.dto.response.*;
import com.ssafy.petfolio.domain.pet.dto.request.gpu.GpuAnswerRequest;
import com.ssafy.petfolio.domain.pet.dto.response.gpu.GpuRedisCheckResponse;
import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.pet.entity.PetLifeStage;
import com.ssafy.petfolio.domain.pet.service.PetImageService;
import com.ssafy.petfolio.domain.pet.service.PetLifeStageService;
import com.ssafy.petfolio.domain.pet.service.PetService;
import com.ssafy.petfolio.domain.pet.service.PetSseService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.security.auth.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@Tag(name = "Pet", description = "반려동물 관리 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/pets")
public class PetController {

    private final PetService petService;
    private final PetLifeStageService petLifeStageService;
    private final PetImageService petImageService;
    private final PetSseService petSseService;

    @Operation(summary = "반려동물 등록", description = "사용자의 반려동물을 등록합니다.")
    @ApiResponses({ @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공") })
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

    @Operation(summary = "반려동물 목록 조회", description = "사용자가 등록한 반려동물 목록을 조회합니다.")
    @ApiResponses({ @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공") })
    @GetMapping
    public ResponseEntity<ApiResponse<List<PetInfoResponse>>> getPets(
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        List<PetInfoResponse> pets = petService.getPetsByUserId(userDetails.getUserId());

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.PET_INFO_READ_SUCCESS,
                pets));
    }

    @Operation(summary = "반려동물 상세 조회", description = "특정 반려동물의 상세 정보를 조회합니다.")
    @ApiResponses({ @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공") })
    @GetMapping("/{petId}")
    public ResponseEntity<ApiResponse<PetDetailResponse>> getPetDetail(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Integer petId) {
        PetDetailResponse pet = petService.getPetDetail(petId, userDetails.getUserId());

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.PET_INFO_DETAIL_READ_SUCCESS, pet));
    }

    @Operation(summary = "반려동물 정보 수정", description = "특정 반려동물의 정보를 수정합니다.")
    @ApiResponses({ @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공") })
    @PatchMapping("/{petId}")
    public ResponseEntity<ApiResponse<Void>> updatePetDetail(
            @PathVariable Integer petId,
            @RequestBody PetUpdateRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        petService.updatePetDetail(request, petId, userDetails.getUserId());

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.PET_INFO_DETAIL_UPDATE_SUCCESS));
    }

    @Operation(summary = "반려동물 삭제", description = "선택한 반려동물을 삭제합니다.")
    @ApiResponses({ @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공") })
    @DeleteMapping("/{petId}")
    public ResponseEntity<ApiResponse<Void>> deletePet(
            @PathVariable Integer petId,
            @AuthenticationPrincipal CustomUserDetails user) {
        petService.deletePet(petId, user.getUserId());

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.PET_DELETE_SUCCESS));
    }

    @Operation(summary = "반려동물 생애주기", description = "품종과 나이를 입력하면 생애주기 페이지에 표시할 정보를 반환합니다.")
    @ApiResponses({ @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공") })
    @GetMapping("/life-cycle")
    public ResponseEntity<PetLifeCycleResponse> getPetLifeCycle(
            @RequestParam String breed,
            @RequestParam Integer age) {

        // 1. 서비스에서 이름 기반으로 데이터 조회 (공백 제거 포함)
        List<PetLifeStage> stages = petLifeStageService.getAllStagesByBreedName(breed.trim());

        // 2. 현재 나이에 해당하는 단계명 찾기 (Stream API)
        String currentStageName = stages.stream()
                .filter(s -> age >= s.getAgeMin() && age <= s.getAgeMax())
                .map(s -> s.getStageType().getDescription())
                .findFirst()
                .orElse("알 수 없음");

        // 3. DTO 변환 및 반환
        List<PetLifeCycleResponse.LifeStageDto> lifeStageDtos = stages.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());

        return ResponseEntity.ok(
                PetLifeCycleResponse.builder()
                        .currentStageName(currentStageName)
                        .lifeStages(lifeStageDtos)
                        .build());
    }

    @Operation(summary = "반려동물 이미지 업로드", description = "반려동물의 프로필 이미지를 업로드합니다.")
    @ApiResponses({ @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공") })
    @PostMapping(path = "{petId}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<PetImageUploadResponse>> uploadPetImage(
            @PathVariable Integer petId,
            @RequestPart(value = "file") MultipartFile file) {

        String imageUrl = petImageService.uploadImage(petId, file);
        PetCategoryImageCheckResponse jobResponse = petService.createJob(petId);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.IMAGE_SUCCESS,
                new PetImageUploadResponse(imageUrl, jobResponse.getJobId())));
    }

    @Operation(summary = "이미지 생성 작업 상태 SSE 구독", description = "이미지 업로드 후 반환된 작업 ID로 상태 업데이트를 받기 위한 웹소켓(SSE) 연결을 합니다.")
    @ApiResponses({ @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공") })
    @GetMapping(value = "/jobs/{jobId}/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public ResponseEntity<SseEmitter> subscribeToJobStatus(@PathVariable String jobId) {
        SseEmitter emitter = petSseService.subscribe(jobId);
        return ResponseEntity.ok(emitter);
    }

    @Operation(summary = "반려동물 이미지(스티커 8개) 조회", description = "생성된 반려동물의 8개 스티커 이미지를 조회합니다.")
    @ApiResponses({ @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공") })
    @GetMapping("{petId}/image")
    public ResponseEntity<ApiResponse<List<StickerResponse>>> getPetImages(
        @AuthenticationPrincipal CustomUserDetails userDetails,
        @PathVariable Integer petId) {

        List<StickerResponse> responses = petService.getPetStickers(petId, userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.IMAGE_READ_SUCCESS, responses));
    }

    @Operation(summary = "반려동물 이미지 삭제", description = "반려동물의 프로필 이미지를 삭제합니다.")
    @ApiResponses({ @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공") })
    @DeleteMapping("{petId}/image")
    public ResponseEntity<ApiResponse<Void>> deletePetImage(
            @PathVariable Integer petId) {

        petImageService.deleteImage(petId);
        petService.deleteStickersByPetId(petId);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.IMAGE_DELETE_SUCCESS));
    }

    // gpu
    @Operation(summary = "[GPU 전용] 이미지 생성 작업 여부 확인", description = "서버에 이미지 작업 요청이 있는지 확인합니다.")
    @ApiResponses({ @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공") })
    @GetMapping("/jobs/pending")
    public ResponseEntity<ApiResponse<GpuRedisCheckResponse>> getPendingJob() {

        GpuRedisCheckResponse jobData = petService.getPendingJob();

        if (jobData == null) {
            return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.JOB_NO_CONTENT));
        }

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.JOB_SUCCESS, jobData));
    }

    @Operation(summary = "[GPU 전용] 이미지 저장", description = "GPU 서버에서 생성된 이미지를 저장합니다.")
    @ApiResponses({ @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공") })
    @PostMapping("/jobs/{jobId}/complete")
    public ResponseEntity<Void> completeJob(
            @PathVariable String jobId,
            @RequestBody GpuAnswerRequest requestDto) {

        if ("SUCCESS".equals(requestDto.getStatus())) {
            petService.completeJob(jobId, requestDto);

            List<String> generatedImages = requestDto.getOutputs().stream()
                    .map(GpuAnswerRequest.OutputDto::getOutputImagePath)
                    .collect(Collectors.toList());

            petSseService.sendToClient(jobId, "complete", generatedImages);
        } else {
            // 실패했을 경우의 예외 처리 (재시도 로직 등)
            System.out.println("GPU 작업 실패: " + jobId);
            petSseService.sendToClient(jobId, "error", "GPU 이미지 생성 실패");
        }

        return ResponseEntity.ok().build();
    }

    private PetLifeCycleResponse.LifeStageDto convertToDto(PetLifeStage stage) {
        return PetLifeCycleResponse.LifeStageDto.builder()
                .stageName(stage.getStageType().getDescription())
                .ageRange(stage.getAgeRange())
                .petMessage(PetLifeCycleResponse.PetMessage.builder()
                        .headline(stage.getHeadline())
                        .detail(stage.getDetail())
                        .build())
                .checklist(stage.getChecklist().stream()
                        .map(item -> PetLifeCycleResponse.ChecklistItemDto.builder()
                                .category(item.getCategory())
                                .description(item.getDescription())
                                .build())
                        .collect(Collectors.toList()))
                .stageSummary(stage.getStageSummary())
                .build();
    }

}
