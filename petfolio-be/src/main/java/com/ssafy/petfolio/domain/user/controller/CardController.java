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

@RestController
@RequestMapping("/api/v1/cards")
@RequiredArgsConstructor
public class CardController {

    private final CardService cardService;

    @PostMapping
    public ResponseEntity<ApiResponse<Void>> linkCard(
            @RequestParam Integer userId, // TODO: 나중에 JWT 시큐리티 적용되면 제거하고 @AuthenticationPrincipal로 변경
            @Valid @RequestBody CardLinkRequest request) {

        cardService.linkCard(userId, request);
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.CARD_LINK_SUCCESS));
    }
}