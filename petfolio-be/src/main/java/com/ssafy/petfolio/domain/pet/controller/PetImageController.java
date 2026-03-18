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

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/pets/{petId}/image")
public class PetImageController {

    private final PetImageService petImageService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<ImageUrlResponse>> uploadPetImage(
            @PathVariable("petId") Integer petId,
            @RequestPart(value="file") MultipartFile file) {

        String imageUrl = petImageService.uploadImage(petId, file);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.IMAGE_SUCCESS,
                new ImageUrlResponse(imageUrl)));
    }

    @DeleteMapping
    public ResponseEntity<ApiResponse<Void>> deletePetImage(
            @PathVariable("petId") Integer petId) {

        petImageService.deleteImage(petId);
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.IMAGE_DELETE_SUCCESS));
    }



}
