package com.ssafy.petfolio.domain.user.controller;

import com.ssafy.petfolio.domain.user.dto.request.UpdateNicknameRequest;
import com.ssafy.petfolio.domain.user.dto.request.UpdatePasswordRequest;
import com.ssafy.petfolio.domain.user.dto.response.MyInfoResponse;
import com.ssafy.petfolio.domain.user.dto.response.UserImageResponse;
import com.ssafy.petfolio.domain.user.service.UserService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.security.auth.CustomUserDetails;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@Tag(name = "User", description = "사용자 정보 API")
@SecurityRequirement(name = "bearerAuth")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/users")
public class UserController {

    private final UserService userService;

    // ─── 내 정보 조회 ─────────────────────────────────────────────────────────

    @Operation(summary = "내 정보 조회", description = "현재 로그인된 사용자의 정보를 조회합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "조회 성공")})
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<MyInfoResponse>> getMyInfo(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        MyInfoResponse response = userService.getMyInfo(userDetails.getUserId());
        return ResponseEntity.status(GlobalSuccessCode.GET_MY_INFO_SUCCESS.getStatus())
                .body(ApiResponse.success(GlobalSuccessCode.GET_MY_INFO_SUCCESS, response));
    }

    // ─── 프로필 이미지 ────────────────────────────────────────────────────────

    @Operation(summary = "프로필 이미지 업로드", description = "유저 프로필 이미지를 업로드합니다. 기존 이미지가 있으면 삭제 후 교체됩니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "업로드 성공")})
    @PostMapping(value = "/me/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ApiResponse<UserImageResponse>> uploadProfileImage(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestPart("file") MultipartFile file
    ) {
        UserImageResponse response = userService.uploadProfileImage(userDetails.getUserId(), file);
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.USER_IMAGE_UPDATE_SUCCESS, response));
    }

    @Operation(summary = "프로필 이미지 삭제", description = "유저 프로필 이미지를 삭제합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "삭제 성공")})
    @DeleteMapping("/me/image")
    public ResponseEntity<ApiResponse<Void>> deleteProfileImage(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        userService.deleteProfileImage(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.USER_IMAGE_DELETE_SUCCESS));
    }

    // ─── 닉네임 변경 ──────────────────────────────────────────────────────────

    @Operation(summary = "닉네임 변경", description = "유저 닉네임을 변경합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "변경 성공")})
    @PatchMapping("/me/nickname")
    public ResponseEntity<ApiResponse<Void>> updateNickname(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody UpdateNicknameRequest request
    ) {
        userService.updateNickname(userDetails.getUserId(), request);
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.USER_NICKNAME_UPDATE_SUCCESS));
    }

    // ─── 비밀번호 변경 ────────────────────────────────────────────────────────

    @Operation(summary = "비밀번호 변경", description = "유저 비밀번호를 변경합니다. 소셜 로그인 사용자는 사용 불가합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "변경 성공")})
    @PatchMapping("/me/password")
    public ResponseEntity<ApiResponse<Void>> updatePassword(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody UpdatePasswordRequest request
    ) {
        userService.updatePassword(userDetails.getUserId(), request);
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.USER_PASSWORD_UPDATE_SUCCESS));
    }

    // ─── 회원 탈퇴 ───────────────────────────────────────────────────────────

    @Operation(summary = "회원 탈퇴", description = "회원을 탈퇴합니다. 그룹원이 존재하는 그룹장은 먼저 그룹장을 위임해야 합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "탈퇴 성공")})
    @DeleteMapping("/me")
    public ResponseEntity<ApiResponse<Void>> withdraw(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        userService.withdraw(userDetails.getUserId());
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.USER_WITHDRAW_SUCCESS));
    }
}