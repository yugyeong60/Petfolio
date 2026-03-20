package com.ssafy.petfolio.domain.auth.store;

import com.ssafy.petfolio.domain.user.entity.User;

import java.time.LocalDateTime;
import java.util.Optional;

public interface RefreshTokenStore {

    void save(User user, String refreshToken, LocalDateTime expiresAt);

    Optional<StoredRefreshToken> findByUser(User user);

    Optional<StoredRefreshToken> findByToken(String refreshToken);

    void deleteByUser(User user);

    void deleteByToken(String refreshToken);
}
