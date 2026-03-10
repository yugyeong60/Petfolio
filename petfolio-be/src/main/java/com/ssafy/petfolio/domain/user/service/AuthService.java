package com.ssafy.petfolio.domain.user.service;

import com.ssafy.petfolio.domain.user.dto.request.LoginRequest;
import com.ssafy.petfolio.domain.user.dto.request.LogoutRequest;
import com.ssafy.petfolio.domain.user.dto.request.ReissueRequest;
import com.ssafy.petfolio.domain.user.dto.response.LoginResponse;
import com.ssafy.petfolio.domain.user.dto.response.TokenResponse;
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
