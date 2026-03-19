package com.ssafy.petfolio.domain.user.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Schema(description = "유저 프로필 이미지 응답 DTO")
@Getter
@Builder
@AllArgsConstructor
public class UserImageResponse {
    @Schema(description = "프로필 이미지 URL", example = "https://s3.ap-northeast-2.amazonaws.com/...")
    private String imageUrl;
}
