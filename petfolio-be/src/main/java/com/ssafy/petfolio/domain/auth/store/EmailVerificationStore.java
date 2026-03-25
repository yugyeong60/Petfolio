package com.ssafy.petfolio.domain.auth.store;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Duration;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class EmailVerificationStore {

    private static final String CODE_PREFIX   = "email:verify:code:";
    private static final String SEND_PREFIX   = "email:verify:send:";
    private static final String FAIL_PREFIX   = "email:verify:fail:";

    private static final Duration CODE_TTL    = Duration.ofMinutes(5);
    private static final Duration COUNTER_TTL = Duration.ofMinutes(10);

    private static final int MAX_SEND_COUNT   = 5;
    private static final int MAX_FAIL_COUNT   = 5;

    private final RedisTemplate<String, Object> redisTemplate;

    public void save(String email, String code) {
        redisTemplate.opsForValue().set(codeKey(email), code, CODE_TTL);
    }

    public Optional<String> find(String email) {
        Object value = redisTemplate.opsForValue().get(codeKey(email));
        return Optional.ofNullable(value).map(Object::toString);
    }

    private static final String VERIFIED_PREFIX = "email:verified:";
    private static final Duration VERIFIED_TTL  = Duration.ofMinutes(30);

    public void deleteCode(String email) {
        redisTemplate.delete(codeKey(email));
    }

    public void saveVerified(String email) {
        redisTemplate.opsForValue().set(verifiedKey(email), "true", VERIFIED_TTL);
    }

    public boolean isVerified(String email) {
        return Boolean.TRUE.equals(redisTemplate.hasKey(verifiedKey(email)));
    }

    public void deleteVerified(String email) {
        redisTemplate.delete(verifiedKey(email));
    }

    /**
     * 재발송 횟수를 증가시키고, 한도 초과 여부를 반환합니다.
     * @return true = 한도 초과 (발송 차단)
     */
    public boolean incrementSendCount(String email) {
        String key = sendKey(email);
        Long count = redisTemplate.opsForValue().increment(key);
        if (count != null && count == 1) {
            redisTemplate.expire(key, COUNTER_TTL);
        }
        return count != null && count > MAX_SEND_COUNT;
    }

    public void incrementFailCount(String email) {
        String key = failKey(email);
        Long count = redisTemplate.opsForValue().increment(key);
        if (count != null && count == 1) {
            redisTemplate.expire(key, COUNTER_TTL);
        }
    }

    public boolean isFailBlocked(String email) {
        Object value = redisTemplate.opsForValue().get(failKey(email));
        if (value == null) return false;
        return Long.parseLong(value.toString()) > MAX_FAIL_COUNT;
    }

    public void resetFailCount(String email) {
        redisTemplate.delete(failKey(email));
    }

    private String codeKey(String email) {
        return CODE_PREFIX + hash(email);
    }

    private String sendKey(String email) {
        return SEND_PREFIX + hash(email);
    }

    private String failKey(String email) {
        return FAIL_PREFIX + hash(email);
    }

    private String verifiedKey(String email) {
        return VERIFIED_PREFIX + hash(email);
    }

    private String hash(String email) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] bytes = digest.digest(email.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : bytes) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 알고리즘을 사용할 수 없습니다.", e);
        }
    }
}
