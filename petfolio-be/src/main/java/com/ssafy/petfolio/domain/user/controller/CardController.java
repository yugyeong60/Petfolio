package com.ssafy.petfolio.domain.user.controller;

import com.ssafy.petfolio.domain.user.dto.request.CardLinkRequest;
import com.ssafy.petfolio.domain.user.service.CardService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.common.response.code.SuccessCode;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "Card", description = "카드 연동 API")
@RestController
@RequestMapping("/api/v1/cards")
@RequiredArgsConstructor
public class CardController {

    private final CardService cardService;

    @Operation(summary = "카드사 연동", description = "사용자의 카드사 정보를 연동합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "연동 성공")})
    @PostMapping
    public ResponseEntity<ApiResponse<Void>> linkCard(
            @RequestParam Integer userId, // TODO: 나중에 JWT 시큐리티 적용되면 제거하고 @AuthenticationPrincipal로 변경
            @Valid @RequestBody CardLinkRequest request) {

        cardService.linkCard(userId, request);
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.CARD_LINK_SUCCESS));
    }
}