package com.ssafy.petfolio.domain.pet.controller;

import com.ssafy.petfolio.domain.pet.service.StickerService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "Sticker", description = "스티커 관리 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/stickers")
public class StickerController {

    private final StickerService stickerService;

    @Operation(summary = "스티커 생성", description = "새로운 스티커를 등록합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공")})
    @PostMapping
    public ApiResponse<Void> create() {
        stickerService.create();
        return ApiResponse.success(GlobalSuccessCode.CREATED);
    }

    @Operation(summary = "스티커 조회", description = "특정 스티커 정보를 조회합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공")})
    @GetMapping("/{id}")
    public ApiResponse<Void> read(@PathVariable Integer id) {
        stickerService.read(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @Operation(summary = "스티커 수정", description = "특정 스티커 정보를 수정합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공")})
    @PatchMapping("/{id}")
    public ApiResponse<Void> update(@PathVariable Integer id) {
        stickerService.update(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @Operation(summary = "스티커 삭제", description = "선택한 스티커를 삭제합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "성공")})
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Integer id) {
        stickerService.delete(id);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }
}
