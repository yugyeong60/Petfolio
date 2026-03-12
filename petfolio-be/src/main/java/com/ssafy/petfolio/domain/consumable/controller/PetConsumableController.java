package com.ssafy.petfolio.domain.consumable.controller;

import com.ssafy.petfolio.domain.consumable.service.PetConsumableService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/pet-consumables")
public class PetConsumableController {

    private final PetConsumableService petConsumableService;

}
