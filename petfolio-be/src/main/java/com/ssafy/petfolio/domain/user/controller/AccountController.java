package com.ssafy.petfolio.domain.user.controller; // 또는 account 패키지

import com.ssafy.petfolio.domain.user.dto.request.AccountLinkRequest;
import com.ssafy.petfolio.domain.user.service.AccountService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import com.ssafy.petfolio.global.common.response.code.SuccessCode;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @PostMapping
    public ResponseEntity<ApiResponse<Void>> linkAccount(
            // TODO: Spring Security 적용되면 @AuthenticationPrincipal 등으로 userId 받아오게 수정
            @RequestParam Integer userId,
            @Valid @RequestBody AccountLinkRequest request) {

        accountService.linkAccount(userId, request);

        return ResponseEntity.ok(ApiResponse.success(GlobalSuccessCode.ACCOUNT_LINK_SUCCESS));
    }
}