package com.ssafy.petfolio.domain.user.dto.response;

import com.ssafy.petfolio.domain.user.entity.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "내 정보 응답 DTO")
@Getter
@Builder
@AllArgsConstructor
public class MyInfoResponse {
    @Schema(description = "사용자 ID", example = "1")
    private Integer userId;
    @Schema(description = "이메일", example = "test@ssafy.com")
    private String email;
    @Schema(description = "닉네임", example = "펫러버")
    private String nickname;
    @Schema(description = "권한", example = "USER")
    private Role role;
    @Schema(description = "소속 그룹 ID", example = "1")
    private Integer groupId;
    @Schema(description = "소속 그룹 이름", example = "펫러버 가족")
    private String groupName;
    @Schema(description = "프로필 이미지 URL", example = "https://example.com/image.jpg")
    private String imageUrl;
}
