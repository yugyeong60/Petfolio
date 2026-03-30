package com.ssafy.petfolio.domain.transaction.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "회원 랭킹 응답 DTO")
public record MemberRankResponse(
        @Schema(description = "회원 ID", example = "1")
        Integer userId,
        @Schema(description = "회원 이름", example = "홍길동")
        String name,
        @Schema(description = "회원 닉네임", example = "홍길동")
        String nickname,
        @Schema
        (description = "회원 프로필 이미지 URL", example = "https://example.com/profile.jpg")
        String profileImageUrl,
        @Schema(description = "총 지출 금액", example = "150000")
        Long totalAmount,
        @Schema(description = "랭킹 순위", example = "1")
        Integer rank
) {}
