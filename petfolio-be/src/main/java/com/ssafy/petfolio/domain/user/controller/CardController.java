package com.ssafy.petfolio.domain.user.controller;

import com.ssafy.petfolio.domain.user.dto.request.CardLinkRequest;
import com.ssafy.petfolio.domain.user.dto.response.CardSimpleResponse;
import com.ssafy.petfolio.domain.user.service.CardService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.common.response.code.SuccessCode;
import com.ssafy.petfolio.global.security.auth.CustomUserDetails;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/cards")
@RequiredArgsConstructor
public class CardController {

    private final CardService cardService;

    @PostMapping
    public ResponseEntity<ApiResponse<Void>> linkCard(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody CardLinkRequest request) {

        cardService.linkCard(userDetails.getUserId(), request);
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.CARD_LINK_SUCCESS));
    }
        @GetMapping
        public ResponseEntity<ApiResponse<List<CardSimpleResponse>>> getMyCards(
                @AuthenticationPrincipal CustomUserDetails userDetails) {

            // 시큐리티 객체에서 유저 ID 추출
            Integer userId = userDetails.getUserId();

            return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS, cardService.getMyCards(userId)));
    }
}