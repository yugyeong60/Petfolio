package com.ssafy.petfolio.domain.card.controller;

import com.ssafy.petfolio.domain.card.dto.request.CardLinkRequest;
import com.ssafy.petfolio.domain.card.dto.response.CardSimpleResponse;
import com.ssafy.petfolio.domain.card.service.CardService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.security.auth.CustomUserDetails;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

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
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody CardLinkRequest request) {

        cardService.linkCard(userDetails.getUserId(), request);
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.CARD_LINK_SUCCESS));
    }
    @Operation(summary = "등록된 카드 목록 조회", description = "사용자가 등록한 카드 목록을 반환합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "조회 성공")})
    @GetMapping
    public ResponseEntity<ApiResponse<List<CardSimpleResponse>>> getMyCards(
                @AuthenticationPrincipal CustomUserDetails userDetails) {

            Integer userId = userDetails.getUserId();

            return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS, cardService.getCardListSummary(userId)));
    }

    @Operation(summary = "카드 삭제", description = "특정 카드를 영구 삭제합니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "카드 삭제 성공")
    })
    @DeleteMapping("/{cardId}")
    public ResponseEntity<ApiResponse<Void>> deleteCard(
            @PathVariable Integer cardId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {

        cardService.deleteCard(userDetails.getUserId(), cardId);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.SUCCESS));
    }
}
