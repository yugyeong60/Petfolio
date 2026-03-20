package com.ssafy.petfolio.domain.user.controller;

import com.ssafy.petfolio.domain.user.dto.request.CreateGroupRequest;
import com.ssafy.petfolio.domain.user.dto.request.JoinGroupRequest;
import com.ssafy.petfolio.domain.user.dto.response.CreateGroupResponse;
import com.ssafy.petfolio.domain.user.dto.response.GroupMembersResponse;
import com.ssafy.petfolio.domain.user.dto.response.InviteCodeResponse;
import com.ssafy.petfolio.domain.user.dto.response.JoinGroupResponse;
import com.ssafy.petfolio.domain.user.service.UserGroupService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.security.auth.CustomUserDetails;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "UserGroup", description = "사용자 그룹 관리 API")
@SecurityRequirement(name = "bearerAuth")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/groups")
public class UserGroupController {
    private final UserGroupService userGroupService;

    @Operation(summary = "그룹 생성", description = "새로운 그룹을 생성합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "생성 성공")})
    @PostMapping
    public ResponseEntity<ApiResponse<CreateGroupResponse>> createGroup(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody CreateGroupRequest request
    ) {
        CreateGroupResponse response = userGroupService.createGroup(userDetails.getUserId(), request);

        return ResponseEntity.status(GlobalSuccessCode.GROUP_CREATE_SUCCESS.getStatus())
                .body(ApiResponse.success(GlobalSuccessCode.GROUP_CREATE_SUCCESS, response));
    }

    @Operation(summary = "내 초대 코드 조회", description = "현재 속한 그룹의 초대 코드를 조회합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "조회 성공")})
    @GetMapping("/me/invite-code")
    public ResponseEntity<ApiResponse<InviteCodeResponse>> getMyInviteCode(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        InviteCodeResponse response = userGroupService.getMyInviteCode(userDetails.getUserId());

        return ResponseEntity.ok(
                ApiResponse.success(GlobalSuccessCode.GROUP_INVITE_CODE_READ_SUCCESS, response)
        );
    }

    @Operation(summary = "그룹 참여", description = "초대 코드를 통해 그룹에 참여합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "참여 성공")})
    @PostMapping("/join")
    public ResponseEntity<ApiResponse<JoinGroupResponse>> joinGroup(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody JoinGroupRequest request
    ) {
        JoinGroupResponse response = userGroupService.joinGroup(userDetails.getUserId(), request);

        return ResponseEntity.ok(
                ApiResponse.success(GlobalSuccessCode.GROUP_JOIN_SUCCESS, response)
        );
    }

    @Operation(summary = "초대 코드 갱신", description = "초대 코드를 새로 갱신합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "갱신 성공")})
    @PostMapping("/me/invite-code/refresh")
    public ResponseEntity<ApiResponse<InviteCodeResponse>> refreshInviteCode(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        InviteCodeResponse response = userGroupService.refreshInviteCode(userDetails.getUserId());

        return ResponseEntity.ok(
                ApiResponse.success(GlobalSuccessCode.GROUP_INVITE_CODE_REFRESH_SUCCESS, response)
        );
    }

    // ─── 그룹원 관리 ───────────────────────────────────────────────────────

    @Operation(summary = "그룹 멤버 조회", description = "현재 속한 그룹의 멤버 목록을 조회합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "조회 성공")})
    @GetMapping("/me/members")
    public ResponseEntity<ApiResponse<GroupMembersResponse>> getGroupMembers(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        GroupMembersResponse response = userGroupService.getGroupMembers(userDetails.getUserId());

        return ResponseEntity.ok(
                ApiResponse.success(GlobalSuccessCode.GROUP_MEMBERS_READ_SUCCESS, response)
        );
    }

    @Operation(summary = "그룹 탈퇴", description = "현재 속한 그룹에서 탈퇴합니다. 방장일 경우 권한이 위임되거나 그룹이 삭제됩니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "탈퇴 성공")})
    @DeleteMapping("/me/leave")
    public ResponseEntity<ApiResponse<Void>> leaveGroup(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        userGroupService.leaveGroup(userDetails.getUserId());

        return ResponseEntity.ok(
                ApiResponse.success(GlobalSuccessCode.GROUP_LEAVE_SUCCESS)
        );
    }

    @Operation(summary = "멤버 강퇴", description = "그룹장이 특정 멤버를 그룹에서 강퇴합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "강퇴 성공")})
    @DeleteMapping("/members/{targetUserId}")
    public ResponseEntity<ApiResponse<Void>> kickMember(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Integer targetUserId
    ) {
        userGroupService.kickMember(userDetails.getUserId(), targetUserId);

        return ResponseEntity.ok(
                ApiResponse.success(GlobalSuccessCode.GROUP_KICK_SUCCESS)
        );
    }

    @Operation(summary = "방장 위임", description = "그룹장이 다른 멤버에게 방장 권한을 위임합니다.")
    @ApiResponses({@io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "위임 성공")})
    @PatchMapping("/members/{targetUserId}/host")
    public ResponseEntity<ApiResponse<Void>> transferHost(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PathVariable Integer targetUserId
    ) {
        userGroupService.transferHost(userDetails.getUserId(), targetUserId);

        return ResponseEntity.ok(
                ApiResponse.success(GlobalSuccessCode.GROUP_TRANSFER_HOST_SUCCESS)
        );
    }
}
