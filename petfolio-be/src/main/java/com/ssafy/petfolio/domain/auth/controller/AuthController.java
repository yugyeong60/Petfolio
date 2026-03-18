package com.ssafy.petfolio.domain.auth.controller;

import com.ssafy.petfolio.domain.auth.dto.request.LoginRequest;
import com.ssafy.petfolio.domain.auth.dto.request.LogoutRequest;
import com.ssafy.petfolio.domain.auth.dto.request.RegisterRequest;
import com.ssafy.petfolio.domain.auth.dto.request.RefreshRequest;
import com.ssafy.petfolio.domain.auth.dto.response.LoginResponse;
import com.ssafy.petfolio.domain.auth.dto.response.RegisterResponse;
import com.ssafy.petfolio.domain.auth.dto.response.TokenResponse;
import com.ssafy.petfolio.domain.auth.service.AuthService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.status(GlobalSuccessCode.LOGIN_SUCCESS.getStatus())
                .body(ApiResponse.success(GlobalSuccessCode.LOGIN_SUCCESS, authService.login(request)));
    }

    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<TokenResponse>> refresh(@Valid @RequestBody RefreshRequest request) {
        return ResponseEntity.status(GlobalSuccessCode.REFRESH_SUCCESS.getStatus())
                .body(ApiResponse.success(GlobalSuccessCode.REFRESH_SUCCESS, authService.refresh(request)));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(@Valid @RequestBody LogoutRequest request) {
        authService.logout(request);
        return ResponseEntity.status(GlobalSuccessCode.LOGOUT_SUCCESS.getStatus())
                .body(ApiResponse.success(GlobalSuccessCode.LOGOUT_SUCCESS));
    }

    @PostMapping("/signup")
    public ResponseEntity<ApiResponse<RegisterResponse>> signup(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(GlobalSuccessCode.SIGNUP_SUCCESS.getStatus())
                .body(ApiResponse.success(GlobalSuccessCode.SIGNUP_SUCCESS, authService.signup(request)));
    }
}