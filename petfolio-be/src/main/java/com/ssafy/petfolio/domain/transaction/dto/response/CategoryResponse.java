package com.ssafy.petfolio.domain.transaction.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "카테고리 정보 응답 DTO")
public record CategoryResponse(
        @Schema(description = "카테고리 ID", example = "1")
        Integer categoryId,
        @Schema(description = "카테고리 이름", example = "식비")
        String categoryName
) {}
