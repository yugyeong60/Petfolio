package com.ssafy.petfolio.domain.auth.controller;

import com.ssafy.petfolio.domain.auth.dto.request.EmailSendRequest;
import com.ssafy.petfolio.domain.auth.dto.request.EmailVerifyRequest;
import com.ssafy.petfolio.domain.auth.dto.request.LoginRequest;
import com.ssafy.petfolio.domain.auth.dto.request.RegisterRequest;
import com.ssafy.petfolio.domain.auth.dto.response.LoginResponse;
import com.ssafy.petfolio.domain.auth.dto.response.LoginResult;
import com.ssafy.petfolio.domain.auth.dto.response.TokenResponse;
import com.ssafy.petfolio.domain.auth.service.AuthService;
import com.ssafy.petfolio.domain.auth.service.EmailService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import com.ssafy.petfolio.global.util.CookieUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.headers.Header;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Auth", description = "인증(회원가입, 로그인, 로그아웃, 토큰 재발급) API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;
    private final EmailService emailService;
    private final CookieUtil cookieUtil;

    @Value("${jwt.refresh-token-expiration}")
    private long refreshTokenExpirationMs;

    @Operation(summary = "로그인", description = "이메일과 비밀번호로 로그인합니다. Refresh Token은 Response Body에 포함되지 않으며, HttpOnly Cookie(refresh_token)로 발급됩니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200",
                    description = "로그인 성공. Refresh Token은 Set-Cookie 헤더(HttpOnly)로 전달됩니다.",
                    headers = @Header(name = "Set-Cookie", description = "refresh_token=<token>; HttpOnly; Path=/; SameSite=Lax",
                            schema = @Schema(type = "string"))
            )
    })
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<LoginResponse>> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response) {
        LoginResult result = authService.login(request);
        addRefreshTokenCookie(response, result.getRefreshToken());
        return ResponseEntity.status(GlobalSuccessCode.LOGIN_SUCCESS.getStatus())
                .body(ApiResponse.success(GlobalSuccessCode.LOGIN_SUCCESS, result.getBody()));
    }

    @Operation(summary = "토큰 재발급", description = "Cookie의 Refresh Token을 사용하여 새 Access Token을 발급받습니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "토큰 재발급 성공")
    })
    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<TokenResponse>> refresh(
            @CookieValue(name = CookieUtil.REFRESH_TOKEN_COOKIE_NAME, required = false) String refreshToken) {
        if (refreshToken == null) {
            throw new BusinessException(GlobalErrorCode.INVALID_REFRESH_TOKEN);
        }
        return ResponseEntity.status(GlobalSuccessCode.REFRESH_SUCCESS.getStatus())
                .body(ApiResponse.success(GlobalSuccessCode.REFRESH_SUCCESS, authService.refresh(refreshToken)));
    }

    @Operation(summary = "로그아웃", description = "Refresh Token을 무효화하여 로그아웃합니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "로그아웃 성공")
    })
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<Void>> logout(
            @CookieValue(name = CookieUtil.REFRESH_TOKEN_COOKIE_NAME, required = false) String refreshToken,
            HttpServletResponse response) {
        if (refreshToken != null) {
            authService.logout(refreshToken);
        }
        deleteRefreshTokenCookie(response);
        return ResponseEntity.status(GlobalSuccessCode.LOGOUT_SUCCESS.getStatus())
                .body(ApiResponse.success(GlobalSuccessCode.LOGOUT_SUCCESS));
    }

    @Operation(summary = "회원가입", description = "사용자 정보를 입력하여 회원가입을 진행합니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "회원가입 성공")
    })
    @PostMapping("/signup")
    public ResponseEntity<ApiResponse<LoginResponse>> signup(
            @Valid @RequestBody RegisterRequest request,
            HttpServletResponse response) {
        LoginResult result = authService.signup(request);
        addRefreshTokenCookie(response, result.getRefreshToken());
        return ResponseEntity.status(GlobalSuccessCode.SIGNUP_SUCCESS.getStatus())
                .body(ApiResponse.success(GlobalSuccessCode.SIGNUP_SUCCESS, result.getBody()));
    }

    // ─── 이메일 인증 ──────────────────────────────────────────────────────────

    @Operation(summary = "이메일 인증 코드 발송", description = "입력한 이메일로 6자리 인증 코드를 발송합니다. 코드는 5분간 유효합니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "발송 성공"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "409", description = "이미 가입된 이메일"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "429", description = "발송 횟수 초과 (10분 내 5회 제한)"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "500", description = "이메일 발송 실패")
    })
    @PostMapping("/email/send")
    public ResponseEntity<ApiResponse<Void>> sendEmailCode(
            @Valid @RequestBody EmailSendRequest request) {
        emailService.sendVerificationCode(request.getEmail());
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.EMAIL_SEND_SUCCESS));
    }

    @Operation(summary = "이메일 인증 코드 검증", description = "발송된 인증 코드를 검증합니다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "200", description = "인증 성공"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "400", description = "인증 코드 불일치 또는 만료"),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(responseCode = "429", description = "검증 시도 횟수 초과 (10분 내 5회 제한)")
    })
    @PostMapping("/email/verify")
    public ResponseEntity<ApiResponse<Void>> verifyEmailCode(
            @Valid @RequestBody EmailVerifyRequest request) {
        emailService.verifyCode(request.getEmail(), request.getCode());
        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.EMAIL_VERIFY_SUCCESS));
    }

    // ─── private helpers ────────────────────────────────────────────────────

    private void addRefreshTokenCookie(HttpServletResponse response, String token) {
        long maxAgeSeconds = refreshTokenExpirationMs / 1000;
        response.addHeader(HttpHeaders.SET_COOKIE,
                cookieUtil.createRefreshTokenCookie(token, maxAgeSeconds).toString());
    }

    private void deleteRefreshTokenCookie(HttpServletResponse response) {
        response.addHeader(HttpHeaders.SET_COOKIE,
                cookieUtil.deleteRefreshTokenCookie().toString());
    }
}
