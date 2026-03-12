package com.ssafy.petfolio.domain.pet.controller;

import com.ssafy.petfolio.domain.pet.dto.Request.PetRegisterRequest;
import com.ssafy.petfolio.domain.pet.dto.Request.PetUpdateRequest;
import com.ssafy.petfolio.domain.pet.dto.Response.PetDetailResponse;
import com.ssafy.petfolio.domain.pet.dto.Response.PetInfoResponse;
import com.ssafy.petfolio.domain.pet.service.PetService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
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
            @RequestParam Integer userId) {

        petService.registerPet(request, userId); // TODO: security 이후 변경

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.PET_CREATE_SUCCESS));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<PetInfoResponse>>> getPets(@RequestParam Integer userId) {

        List<PetInfoResponse> pets = petService.getPetsByUserId(userId);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.PET_INFO_READ_SUCCESS, pets));
    }

    @GetMapping("/{petId}")
    public ResponseEntity<ApiResponse<PetDetailResponse>> getPetDetail(
            @RequestParam Integer userId,
            @PathVariable Integer petId
    ) {
        PetDetailResponse pet = petService.getPetDetail(petId, userId);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.PET_INFO_DETAIL_READ_SUCCESS, pet));
    }

    @PatchMapping("/{petId}")
    public ResponseEntity<ApiResponse<Void>> updatePetDetail(
            @PathVariable Integer petId,
            @RequestBody PetUpdateRequest request,
            @RequestParam Integer userId
            ) {

        petService.updatePetDetail(request, petId, userId);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.PET_INFO_DETAIL_UPDATE_SUCCESS));
    }

    @DeleteMapping("/{petId}")
    public ResponseEntity<ApiResponse<Void>> deletePet(
            @PathVariable Integer petId,
            @RequestParam Integer userId
    ) {
        petService.deletePet(petId, userId);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.PET_DELETE_SUCCESS));
    }
}
