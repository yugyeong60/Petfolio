package com.ssafy.petfolio.domain.auth.store;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class EmailVerificationStore {

    private static final String KEY_PREFIX = "email:verify:";
    private static final Duration TTL = Duration.ofMinutes(5);

    private final RedisTemplate<String, Object> redisTemplate;

    public void save(String email, String code) {
        redisTemplate.opsForValue().set(key(email), code, TTL);
    }

    public Optional<String> find(String email) {
        Object value = redisTemplate.opsForValue().get(key(email));
        return Optional.ofNullable(value).map(Object::toString);
    }

    public void delete(String email) {
        redisTemplate.delete(key(email));
    }

    private String key(String email) {
        return KEY_PREFIX + email;
    }
}
