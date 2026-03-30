package com.ssafy.petfolio.domain.auth.service;

import com.ssafy.petfolio.domain.auth.dto.request.LoginRequest;
import com.ssafy.petfolio.domain.auth.dto.request.RegisterRequest;
import com.ssafy.petfolio.domain.auth.dto.response.LoginResponse;
import com.ssafy.petfolio.domain.auth.dto.response.LoginResult;
import com.ssafy.petfolio.domain.auth.dto.response.TokenResponse;
import com.ssafy.petfolio.domain.auth.store.EmailVerificationStore;
import com.ssafy.petfolio.domain.auth.store.RefreshTokenStore;
import com.ssafy.petfolio.domain.auth.store.StoredRefreshToken;
import com.ssafy.petfolio.domain.card.entity.Card;
import com.ssafy.petfolio.domain.card.repository.CardRepository;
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
    private final EmailVerificationStore emailVerificationStore;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final SsafyApiClient ssafyApiClient;
    private final CardRepository cardRepository;

    @Transactional
    public LoginResult signup(RegisterRequest request) {
        if (!emailVerificationStore.isVerified(request.getEmail())) {
            throw new BusinessException(GlobalErrorCode.EMAIL_NOT_VERIFIED);
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BusinessException(GlobalErrorCode.EMAIL_ALREADY_EXISTS);
        }

        String userKey = ssafyApiClient.createSsafyAccount(request.getEmail());

        User user = User.builder()
                .name(request.getName())
                .nickname(request.getNickname())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .userTokens(userKey)
                .provider(Provider.LOCAL)
                .role(Role.GUEST)
                .status(UserStatus.ACTIVE)
                .build();

        User savedUser = userRepository.save(user);

        Card cashWallet = Card.builder()
                .user(savedUser)
                .cardIssuerName("Petfolio")
                .cardName("현금 지갑")
                .cvc("000")
                .cardNo("CASH-WALLET")
                .isManual(true)
                .build();

        cardRepository.save(cashWallet);
        emailVerificationStore.deleteVerified(request.getEmail());

        String accessToken = jwtTokenProvider.createAccessToken(savedUser.getId(), savedUser.getRole().name());
        String refreshToken = jwtTokenProvider.createRefreshToken(savedUser.getId());
        LocalDateTime refreshTokenExpiresAt = jwtTokenProvider.getExpiration(refreshToken);

        refreshTokenStore.save(savedUser, refreshToken, refreshTokenExpiresAt);

        LoginResponse body = LoginResponse.builder()
                .accessToken(accessToken)
                .userId(savedUser.getId())
                .email(savedUser.getEmail())
                .nickname(savedUser.getNickname())
                .imageUrl(savedUser.getImageUrl())
                .build();

        return new LoginResult(body, refreshToken);
    }

    /**
     * 로그인: Access Token은 Body로, Refresh Token은 HttpOnly Cookie로 제공합니다.
     * Refresh Token은 컨트롤러에서 Cookie에 세팅합니다.
     */
    @Transactional
    public LoginResult login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.INVALID_LOGIN));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BusinessException(GlobalErrorCode.INVALID_LOGIN);
        }

        if (user.getStatus() == UserStatus.DELETED) {
            throw new BusinessException(GlobalErrorCode.DELETED_USER);
        }

        String accessToken = jwtTokenProvider.createAccessToken(
                user.getId(),
                user.getRole().name()
        );
        String refreshToken = jwtTokenProvider.createRefreshToken(user.getId());
        LocalDateTime refreshTokenExpiresAt = jwtTokenProvider.getExpiration(refreshToken);

        refreshTokenStore.deleteByUser(user);
        refreshTokenStore.save(user, refreshToken, refreshTokenExpiresAt);

        LoginResponse body = LoginResponse.builder()
                .accessToken(accessToken)
                .userId(user.getId())
                .email(user.getEmail())
                .nickname(user.getNickname())
                .imageUrl(user.getImageUrl())
                .build();

        return new LoginResult(body, refreshToken);
    }

    /**
     * Refresh Token을 검증하고 새 Access Token을 발급합니다.
     * Refresh Token은 Cookie에서 읽어옵니다.
     */
    @Transactional
    public TokenResponse refresh(String refreshToken) {
        StoredRefreshToken storedToken = refreshTokenStore.findByToken(refreshToken)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.INVALID_REFRESH_TOKEN));

        User user = userRepository.findById(storedToken.userId())
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        String newAccessToken = jwtTokenProvider.createAccessToken(
                user.getId(),
                user.getRole().name()
        );

        return TokenResponse.builder()
                .accessToken(newAccessToken)
                .build();
    }

    /**
     * 로그아웃: Refresh Token을 무효화합니다.
     * Refresh Token은 Cookie에서 읽어옵니다.
     */
    @Transactional
    public void logout(String refreshToken) {
        refreshTokenStore.deleteByToken(refreshToken);
    }
}
