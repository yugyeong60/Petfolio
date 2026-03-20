package com.ssafy.petfolio.domain.auth.store;

import java.time.LocalDateTime;

public record StoredRefreshToken(
        Integer userId,
        String refreshToken,
        LocalDateTime expiresAt
) {
}
