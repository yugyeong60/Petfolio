package com.ssafy.petfolio.domain.pet.controller;

import com.ssafy.petfolio.domain.pet.service.StickerService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "Sticker", description = "스티커 관리 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/stickers")
public class StickerController {

    private final StickerService stickerService;

}
