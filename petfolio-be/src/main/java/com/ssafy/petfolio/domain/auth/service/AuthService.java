package com.ssafy.petfolio.domain.auth.service;

import com.ssafy.petfolio.domain.auth.dto.request.LoginRequest;
import com.ssafy.petfolio.domain.auth.dto.request.LogoutRequest;
import com.ssafy.petfolio.domain.auth.dto.request.RegisterRequest;
import com.ssafy.petfolio.domain.auth.dto.request.ReissueRequest;
import com.ssafy.petfolio.domain.auth.dto.response.LoginResponse;
import com.ssafy.petfolio.domain.auth.dto.response.RegisterResponse;
import com.ssafy.petfolio.domain.auth.dto.response.TokenResponse;
import com.ssafy.petfolio.domain.auth.store.RefreshTokenStore;
import com.ssafy.petfolio.domain.user.dto.response.SsafyMemberCreateResponse;
import com.ssafy.petfolio.domain.user.entity.Provider;
import com.ssafy.petfolio.domain.user.entity.Role;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.entity.UserStatus;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.SsafyApiClient;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import com.ssafy.petfolio.global.security.jwt.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenStore refreshTokenStore;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final SsafyApiClient ssafyApiClient;

    @Transactional
    public RegisterResponse signup(RegisterRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BusinessException(GlobalErrorCode.EMAIL_ALREADY_EXISTS);
        }

        SsafyMemberCreateResponse ssafyResponse = ssafyApiClient.createSsafyAccount(request.getEmail());

        User user = User.builder()
                .name(request.getName())
                .nickname(request.getNickname())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .userTokens(ssafyResponse.getUserKey())
                .provider(Provider.LOCAL)
                .role(Role.GUEST)
                .status(UserStatus.ACTIVE)
                .build();

        User savedUser = userRepository.save(user);

        return RegisterResponse.builder()
                .userId(savedUser.getId())
                .email(savedUser.getEmail())
                .build();
    }

    @Transactional
    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.INVALID_LOGIN));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BusinessException(GlobalErrorCode.INVALID_LOGIN);
        }

        String accessToken = jwtTokenProvider.createAccessToken(
                user.getId(),
                user.getRole().name()
        );
        String refreshToken = jwtTokenProvider.createRefreshToken(user.getId());
        LocalDateTime refreshTokenExpiresAt = jwtTokenProvider.getExpiration(refreshToken);

        refreshTokenStore.deleteByUser(user);
        refreshTokenStore.save(user, refreshToken, refreshTokenExpiresAt);

        return LoginResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken)
                .userId(user.getId())
                .email(user.getEmail())
                .nickname(user.getNickname())
                .imageUrl(user.getImageUrl())
                .build();
    }

    @Transactional
    public TokenResponse reissue(ReissueRequest request) {
        return null;
    }

    @Transactional
    public void logout(LogoutRequest request) {
    }
}