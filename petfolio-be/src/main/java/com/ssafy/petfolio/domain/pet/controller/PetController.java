package com.ssafy.petfolio.domain.pet.controller;

import com.ssafy.petfolio.domain.pet.dto.Request.PetRegisterRequest;
import com.ssafy.petfolio.domain.pet.dto.Request.PetUpdateRequest;
import com.ssafy.petfolio.domain.pet.dto.Response.PetDetailResponse;
import com.ssafy.petfolio.domain.pet.dto.Response.PetInfoResponse;
import com.ssafy.petfolio.domain.pet.service.PetService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.security.auth.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/pets")
public class PetController {

    private final PetService petService;

    @PostMapping
    public ResponseEntity<ApiResponse<Void>> createPet(
            @RequestBody PetRegisterRequest request,
            @AuthenticationPrincipal CustomUserDetails user) {

        petService.registerPet(request, user.getUserId());

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.PET_CREATE_SUCCESS));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<PetInfoResponse>>> getPets(
            @AuthenticationPrincipal CustomUserDetails user) {

        List<PetInfoResponse> pets = petService.getPetsByUserId(user.getUserId());

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.PET_INFO_READ_SUCCESS, pets));
    }

    @GetMapping("/{petId}")
    public ResponseEntity<ApiResponse<PetDetailResponse>> getPetDetail(
            @AuthenticationPrincipal CustomUserDetails user,
            @PathVariable Integer petId
    ) {
        PetDetailResponse pet = petService.getPetDetail(petId, user.getUserId());

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.PET_INFO_DETAIL_READ_SUCCESS, pet));
    }

    @PatchMapping("/{petId}")
    public ResponseEntity<ApiResponse<Void>> updatePetDetail(
            @PathVariable Integer petId,
            @RequestBody PetUpdateRequest request,
            @AuthenticationPrincipal CustomUserDetails user
            ) {

        petService.updatePetDetail(request, petId, user.getUserId());

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.PET_INFO_DETAIL_UPDATE_SUCCESS));
    }

    @DeleteMapping("/{petId}")
    public ResponseEntity<ApiResponse<Void>> deletePet(
            @PathVariable Integer petId,
            @AuthenticationPrincipal CustomUserDetails user
    ) {
        petService.deletePet(petId, user.getUserId());

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.PET_DELETE_SUCCESS));
    }
}
