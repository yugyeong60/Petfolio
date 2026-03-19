package com.ssafy.petfolio.domain.consumable.controller;

import com.ssafy.petfolio.domain.consumable.service.PetConsumableService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "PetConsumable", description = "반려동물 소비재 관리 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/pet-consumables")
public class PetConsumableController {

    private final PetConsumableService petConsumableService;

}
