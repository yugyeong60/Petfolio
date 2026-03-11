package com.ssafy.petfolio.domain.auth.controller;

import com.ssafy.petfolio.domain.auth.dto.request.LoginRequest;
import com.ssafy.petfolio.domain.auth.dto.request.LogoutRequest;
import com.ssafy.petfolio.domain.auth.dto.request.RegisterRequest;
import com.ssafy.petfolio.domain.auth.dto.request.ReissueRequest;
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
        return ResponseEntity.status(GlobalSuccessCode.SUCCESS.getStatus())
                .body(ApiResponse.success(GlobalSuccessCode.SUCCESS, authService.login(request)));
    }

    @PostMapping("/reissue")
    public ResponseEntity<ApiResponse<TokenResponse>> reissue(@Valid @RequestBody ReissueRequest request) {
        return ResponseEntity.status(GlobalSuccessCode.SUCCESS.getStatus())
                .body(ApiResponse.success(GlobalSuccessCode.SUCCESS, authService.reissue(request)));
    }

    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(@Valid @RequestBody LogoutRequest request) {
        authService.logout(request);
        return ResponseEntity.status(GlobalSuccessCode.SUCCESS.getStatus())
                .body(ApiResponse.success(GlobalSuccessCode.SUCCESS));
    }

    @PostMapping("/signup")
    public ResponseEntity<ApiResponse<RegisterResponse>> signup(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.status(GlobalSuccessCode.CREATED.getStatus())
                .body(ApiResponse.success(GlobalSuccessCode.CREATED, authService.signup(request)));
    }
}