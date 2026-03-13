package com.ssafy.petfolio.domain.user.controller;

import com.ssafy.petfolio.domain.user.dto.response.MyInfoResponse;
import com.ssafy.petfolio.domain.user.service.UserService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.security.auth.CustomUserDetails;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@SecurityRequirement(name = "bearerAuth")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/users")
public class UserController {

    private final UserService userService;

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<MyInfoResponse>> getMyInfo(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        MyInfoResponse response = userService.getMyInfo(userDetails.getUserId());

        return ResponseEntity.status(GlobalSuccessCode.GET_MY_INFO_SUCCESS.getStatus())
                .body(ApiResponse.success(GlobalSuccessCode.GET_MY_INFO_SUCCESS, response));
    }
}