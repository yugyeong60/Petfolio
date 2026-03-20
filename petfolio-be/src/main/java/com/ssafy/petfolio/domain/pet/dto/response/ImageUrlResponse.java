package com.ssafy.petfolio.domain.pet.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "이미지 업로드 응답 DTO")
public record ImageUrlResponse(
    @Schema(description = "업로드된 이미지 URL", example = "https://example.com/image.png") 
    String url
) {}
