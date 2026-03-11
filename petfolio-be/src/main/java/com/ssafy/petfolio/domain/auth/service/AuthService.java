package com.ssafy.petfolio.domain.auth.service;

import com.ssafy.petfolio.domain.auth.dto.request.LoginRequest;
import com.ssafy.petfolio.domain.auth.dto.request.LogoutRequest;
import com.ssafy.petfolio.domain.auth.dto.request.RegisterRequest;
import com.ssafy.petfolio.domain.auth.dto.request.ReissueRequest;
import com.ssafy.petfolio.domain.auth.dto.response.LoginResponse;
import com.ssafy.petfolio.domain.auth.dto.response.RegisterResponse;
import com.ssafy.petfolio.domain.auth.dto.response.TokenResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    public RegisterResponse signup(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("이미 사용 중인 이메일입니다.");
        }

        User user = User.builder()
                .name(request.getName())
                .nickname(request.getNickname())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .userTokens("") // 지금은 임시값 TO-DO : 이후에 수정
                .provider(Provider.LOCAL)
                .role(Role.GUEST)
                .status(UserStatus.ACTIVE)
                .build();

        User savedUser = userRepository.save(user);

        return new RegisterResponse(
                savedUser.getId(),
                savedUser.getEmail()
        );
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