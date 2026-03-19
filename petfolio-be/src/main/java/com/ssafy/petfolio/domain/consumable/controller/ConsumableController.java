package com.ssafy.petfolio.domain.consumable.controller;

import com.ssafy.petfolio.domain.consumable.service.ConsumableService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "Consumable", description = "도감(소비재) API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/consumables")
public class ConsumableController {

    private final ConsumableService consumableService;

}
