package com.ssafy.petfolio.domain.pet.controller;

import com.ssafy.petfolio.domain.pet.dto.request.gpu.GpuAnswerRequest;
import com.ssafy.petfolio.domain.pet.dto.response.PetImageUploadResponse;
import com.ssafy.petfolio.domain.pet.dto.response.StickerResponse;
import com.ssafy.petfolio.domain.pet.dto.response.gpu.GpuRedisCheckResponse;
import com.ssafy.petfolio.domain.pet.service.PetImageService;
import com.ssafy.petfolio.global.common.service.SseService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.security.auth.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;


@Tag(name = "Sticker", description = "카테고리 스티커 관리 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/stickers")
public class StickerController {

    private final PetImageService petImageService;
    private final SseService sseService;

    @Operation(summary = "반려동물 이미지 업로드", description = "반려동물의 프로필 이미지를 업로드합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공")})
    @PostMapping(path = "/{petId}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<PetImageUploadResponse>> uploadPetImage(
        @PathVariable Integer petId,
        @RequestPart(value = "file") MultipartFile file) {

        PetImageUploadResponse response = petImageService.uploadImageAndCreateJob(petId, file);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.IMAGE_SUCCESS,
            response));
    }

    @Operation(summary = "이미지 생성 작업 상태 SSE 구독", description = "이미지 업로드 후 반환된 작업 ID로 상태 업데이트를 받기 위한 웹소켓(SSE) 연결을 합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공")})
    @GetMapping(value = "/jobs/{jobId}/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public ResponseEntity<SseEmitter> subscribeToJobStatus(@PathVariable String jobId) {

        SseEmitter emitter = sseService.subscribe(jobId);

        return ResponseEntity.ok()
                .header("X-Accel-Buffering", "no")    // 핵심: Nginx 버퍼링 무시
                .header("Cache-Control", "no-cache")  // 캐싱 방지
                .header("Connection", "keep-alive")   // 지속적인 연결 명시
                .body(emitter);
    }

    @Operation(summary = "반려동물 이미지(스티커 8개 조회)", description = "생성된 반려동물의 8개 스티커 이미지를 조회합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공")})
    @GetMapping("/{petId}/image")
    public ResponseEntity<ApiResponse<List<StickerResponse>>> getPetImages(
        @AuthenticationPrincipal CustomUserDetails userDetails,
        @PathVariable Integer petId) {

        List<StickerResponse> responses = petImageService.getPetStickers(petId, userDetails.getUserId());

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.IMAGE_READ_SUCCESS, responses));
    }

    @Operation(summary = "반려동물 이미지 삭제", description = "반려동물의 프로필 이미지를 삭제합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공")})
    @DeleteMapping("/{petId}/image")
    public ResponseEntity<ApiResponse<Void>> deletePetImage(
        @PathVariable Integer petId) {

        petImageService.deleteImage(petId);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.IMAGE_DELETE_SUCCESS));
    }

    // gpu
    @Operation(summary = "[GPU 전용] 이미지 생성 작업 여부 확인", description = "서버에 이미지 작업 요청이 있는지 확인합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공")})
    @GetMapping("/jobs/pending")
    public ResponseEntity<ApiResponse<GpuRedisCheckResponse>> getPendingJob() {

        GpuRedisCheckResponse jobData = petImageService.getPendingJob();

        if (jobData == null) {
            return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.JOB_NO_CONTENT));
        }

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.JOB_SUCCESS, jobData));
    }

    @Operation(summary = "[GPU 전용] 이미지 저장", description = "GPU 서버에서 생성된 이미지를 저장합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공")})
    @PostMapping("/jobs/{jobId}/complete")
    public ResponseEntity<ApiResponse<Void>> completeJob(
        @PathVariable String jobId,
        @RequestBody GpuAnswerRequest requestDto) {

        petImageService.processGpuJobResult(jobId, requestDto);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.JOB_COMPLETED));
    }
}
