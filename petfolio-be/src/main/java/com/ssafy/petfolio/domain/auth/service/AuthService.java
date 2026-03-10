package com.ssafy.petfolio.domain.auth.service;

import com.ssafy.petfolio.domain.auth.dto.request.LoginRequest;
import com.ssafy.petfolio.domain.auth.dto.request.LogoutRequest;
import com.ssafy.petfolio.domain.auth.dto.request.ReissueRequest;
import com.ssafy.petfolio.domain.auth.dto.response.LoginResponse;
import com.ssafy.petfolio.domain.auth.dto.response.TokenResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {
    public void signup() {
    }

    public LoginResponse login(LoginRequest request) {
        return null;
    }

    public TokenResponse reissue(ReissueRequest request) {
        return null;
    }

    public void logout(LogoutRequest request) {
    }
}
