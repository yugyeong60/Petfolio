package com.ssafy.petfolio.domain.auth.store;

import com.ssafy.petfolio.domain.auth.entity.RefreshToken;
import com.ssafy.petfolio.domain.auth.repository.RefreshTokenRepository;
import com.ssafy.petfolio.domain.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class JpaRefreshTokenStore implements RefreshTokenStore {

    private final RefreshTokenRepository refreshTokenRepository;

    @Override
    public void save(User user, String refreshToken, LocalDateTime expiresAt) {
        RefreshToken entity = refreshTokenRepository.findByUser(user)
                .orElseGet(() -> RefreshToken.create(user, refreshToken, expiresAt));

        entity.updateToken(refreshToken, expiresAt);
        refreshTokenRepository.save(entity);
    }

    @Override
    public Optional<StoredRefreshToken> findByUser(User user) {
        return refreshTokenRepository.findByUser(user)
                .map(token -> new StoredRefreshToken(
                        token.getUser().getId(),
                        token.getRefreshToken(),
                        token.getExpiresAt()
                ));
    }

    @Override
    public Optional<StoredRefreshToken> findByToken(String refreshToken) {
        return refreshTokenRepository.findByRefreshToken(refreshToken)
                .map(token -> new StoredRefreshToken(
                        token.getUser().getId(),
                        token.getRefreshToken(),
                        token.getExpiresAt()
                ));
    }

    @Override
    public void deleteByUser(User user) {
        refreshTokenRepository.deleteByUser(user);
    }

    @Override
    public void deleteByToken(String refreshToken) {
        refreshTokenRepository.findByRefreshToken(refreshToken)
                .ifPresent(refreshTokenRepository::delete);
    }
}
