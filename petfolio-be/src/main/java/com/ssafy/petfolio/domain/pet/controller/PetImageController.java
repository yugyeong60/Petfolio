package com.ssafy.petfolio.domain.pet.controller;

import com.ssafy.petfolio.domain.pet.dto.response.ImageUrlResponse;
import com.ssafy.petfolio.domain.pet.service.PetImageService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "PetImage", description = "반려동물 이미지 관리 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/pets/{petId}/image")
public class PetImageController {

    private final PetImageService petImageService;

    @Operation(summary = "반려동물 이미지 업로드", description = "반려동물의 프로필 이미지를 업로드합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공")})
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ImageUrlResponse>> uploadPetImage(
            @PathVariable("petId") Integer petId,
            @RequestPart(value="file") MultipartFile file) {

        String imageUrl = petImageService.uploadImage(petId, file);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.IMAGE_SUCCESS,
                new ImageUrlResponse(imageUrl)));
    }

    @Operation(summary = "반려동물 이미지 삭제", description = "반려동물의 프로필 이미지를 삭제합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공")})
    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> deletePetImage(
            @PathVariable("petId") Integer petId) {

        petImageService.deleteImage(petId);
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.IMAGE_DELETE_SUCCESS));
    }



}
