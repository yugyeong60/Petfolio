package com.ssafy.petfolio.domain.user.controller;

import com.ssafy.petfolio.domain.user.service.PetGroupService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/pet-groups")
public class PetGroupController {

    private final PetGroupService petGroupService;

}
