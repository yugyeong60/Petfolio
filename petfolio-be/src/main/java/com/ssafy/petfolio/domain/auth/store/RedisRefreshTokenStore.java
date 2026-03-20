package com.ssafy.petfolio.domain.auth.store;

import com.ssafy.petfolio.domain.user.entity.User;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class RedisRefreshTokenStore implements RefreshTokenStore {

    private static final String TOKEN_KEY_PREFIX = "auth:refresh:token:";
    private static final String USER_KEY_PREFIX  = "auth:refresh:user:";

    private final RedisTemplate<String, Object> redisTemplate;

    @Override
    public void save(User user, String refreshToken, LocalDateTime expiresAt) {
        Duration ttl = Duration.between(LocalDateTime.now(), expiresAt);
        if (ttl.isNegative() || ttl.isZero()) return;

        String tokenKey = tokenKey(refreshToken);
        String userKey  = userKey(user.getId());

        redisTemplate.opsForValue().set(tokenKey, String.valueOf(user.getId()), ttl);
        redisTemplate.opsForValue().set(userKey, refreshToken, ttl);
    }

    @Override
    public Optional<StoredRefreshToken> findByToken(String refreshToken) {
        Object userId = redisTemplate.opsForValue().get(tokenKey(refreshToken));
        if (userId == null) return Optional.empty();

        return Optional.of(new StoredRefreshToken(
                Integer.parseInt(userId.toString()),
                refreshToken,
                LocalDateTime.MAX
        ));
    }

    @Override
    public Optional<StoredRefreshToken> findByUser(User user) {
        Object token = redisTemplate.opsForValue().get(userKey(user.getId()));
        if (token == null) return Optional.empty();

        return Optional.of(new StoredRefreshToken(
                user.getId(),
                token.toString(),
                LocalDateTime.MAX
        ));
    }

    @Override
    public void deleteByUser(User user) {
        String userKey = userKey(user.getId());
        Object token = redisTemplate.opsForValue().get(userKey);
        if (token != null) {
            redisTemplate.delete(tokenKey(token.toString()));
        }
        redisTemplate.delete(userKey);
    }

    @Override
    public void deleteByToken(String refreshToken) {
        String tokenKey = tokenKey(refreshToken);
        Object userId = redisTemplate.opsForValue().get(tokenKey);
        if (userId != null) {
            redisTemplate.delete(userKey(Integer.parseInt(userId.toString())));
        }
        redisTemplate.delete(tokenKey);
    }

    private String tokenKey(String token) {
        return TOKEN_KEY_PREFIX + token;
    }

    private String userKey(Integer userId) {
        return USER_KEY_PREFIX + userId;
    }
}
