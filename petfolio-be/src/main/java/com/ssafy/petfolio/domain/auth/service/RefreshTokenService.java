package com.ssafy.petfolio.domain.auth.service;

import com.ssafy.petfolio.domain.auth.entity.RefreshToken;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.auth.repository.RefreshTokenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RefreshTokenService {

    private final RefreshTokenRepository refreshTokenRepository;

    @Transactional
    public void saveOrUpdate(User user, String token, LocalDateTime expiresAt) {
        refreshTokenRepository.findByUser(user)
                .ifPresentOrElse(
                        existing -> existing.updateToken(token, expiresAt),
                        () -> refreshTokenRepository.save(RefreshToken.create(user, token, expiresAt))
                );
    }

    public RefreshToken getByToken(String refreshToken) {
        return refreshTokenRepository.findByRefreshToken(refreshToken)
                .orElseThrow(() -> new IllegalArgumentException("유효하지 않은 리프레시 토큰입니다."));
    }

    @Transactional
    public void deleteByUser(User user) {
        refreshTokenRepository.deleteByUser(user);
    }
}