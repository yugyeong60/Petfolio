package com.ssafy.petfolio.domain.user.controller;

import com.ssafy.petfolio.domain.user.dto.request.CreateGroupRequest;
import com.ssafy.petfolio.domain.user.dto.request.JoinGroupRequest;
import com.ssafy.petfolio.domain.user.dto.response.CreateGroupResponse;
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

@SecurityRequirement(name = "bearerAuth")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/groups")
public class UserGroupController {
    private final UserGroupService userGroupService;

    @PostMapping
    public ResponseEntity<ApiResponse<CreateGroupResponse>> createGroup(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody CreateGroupRequest request
    ) {
        CreateGroupResponse response = userGroupService.createGroup(userDetails.getUserId(), request);

        return ResponseEntity.status(GlobalSuccessCode.GROUP_CREATE_SUCCESS.getStatus())
                .body(ApiResponse.success(GlobalSuccessCode.GROUP_CREATE_SUCCESS, response));
    }

    @GetMapping("/me/invite-code")
    public ResponseEntity<ApiResponse<InviteCodeResponse>> getMyInviteCode(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        InviteCodeResponse response = userGroupService.getMyInviteCode(userDetails.getUserId());

        return ResponseEntity.ok(
                ApiResponse.success(GlobalSuccessCode.GROUP_INVITE_CODE_READ_SUCCESS, response)
        );
    }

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

    @PostMapping("/me/invite-code/refresh")
    public ResponseEntity<ApiResponse<InviteCodeResponse>> refreshInviteCode(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        InviteCodeResponse response = userGroupService.refreshInviteCode(userDetails.getUserId());

        return ResponseEntity.ok(
                ApiResponse.success(GlobalSuccessCode.GROUP_INVITE_CODE_REFRESH_SUCCESS, response)
        );
    }
}
