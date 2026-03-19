package com.ssafy.petfolio.domain.user.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "개별 그룹 멤버 응답 DTO")
@Getter
@Builder
@AllArgsConstructor
public class GroupMemberResponse {
    @Schema(description = "사용자 ID", example = "1")
    private Integer userId;
    @Schema(description = "이름", example = "홍길동")
    private String name;
    @Schema(description = "닉네임", example = "펫러버")
    private String nickname;
    @Schema(description = "프로필 이미지 URL", example = "https://example.com/image.jpg")
    private String imageUrl;
    @Schema(description = "권한 (역할)", example = "USER")
    private String role;
}
