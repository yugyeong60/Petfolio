package com.ssafy.petfolio.domain.user.controller;

import com.ssafy.petfolio.domain.user.dto.request.LoginRequest;
import com.ssafy.petfolio.domain.user.dto.request.LogoutRequest;
import com.ssafy.petfolio.domain.user.dto.request.ReissueRequest;
import com.ssafy.petfolio.domain.user.dto.response.LoginResponse;
import com.ssafy.petfolio.domain.user.dto.response.TokenResponse;
import com.ssafy.petfolio.domain.user.service.AuthService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(@RequestBody LoginRequest request) {
        return ApiResponse.success(GlobalSuccessCode.SUCCESS, authService.login(request));
    }

    @PostMapping("/reissue")
    public ApiResponse<TokenResponse> reissue(@RequestBody ReissueRequest request) {
        return ApiResponse.success(GlobalSuccessCode.SUCCESS, authService.reissue(request));
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout(@RequestBody LogoutRequest request) {
        authService.logout(request);
        return ApiResponse.success(GlobalSuccessCode.SUCCESS);
    }

    @PostMapping("/signup")
    public ApiResponse<Void> signup() {
        authService.signup();
        return ApiResponse.success(GlobalSuccessCode.CREATED);
    }
}