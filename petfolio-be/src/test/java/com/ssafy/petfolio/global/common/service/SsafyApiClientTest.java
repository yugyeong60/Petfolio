package com.ssafy.petfolio.global.common.service;

import com.ssafy.petfolio.global.common.SsafyApiClient;
import org.junit.jupiter.api.Disabled;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.assertj.core.api.Assertions.assertThat;

// 실제 SSAFY API 서버와 통신하는 테스트이므로, 개발 중에는 주석 처리하여 자동화된 테스트에서 제외. 필요 시 수동으로 실행하여 검증.
@Disabled
@SpringBootTest
class SsafyApiClientTest {

    @Autowired
    private SsafyApiClient ssafyApiClient;

    @Test
    @DisplayName("SSAFY 금융망 API - 기가입자 계정 생성 시도 시 기존 UserKey 반환 (멱등성 검증)")
    void createSsafyAccount_Idempotency_Success() {
        // given
        String testEmail = "idempotency_" + System.currentTimeMillis() + "@ssafy.com";

        // 1. 최초 가입 진행
        String firstUserKey = ssafyApiClient.createSsafyAccount(testEmail);
        System.out.println("최초 발급된 UserKey: " + firstUserKey);
        assertThat(firstUserKey).isNotNull();

        // when
        // 똑같은 이메일로 다시 가입 시도
        String secondUserKey = ssafyApiClient.createSsafyAccount(testEmail);

        // then
        System.out.println("두 번째 요청으로 조회된 UserKey: " + secondUserKey);

        // 예외 없이 정상 응답되며, 두 키 값이 완벽하게 동일해야 함
        assertThat(secondUserKey).isNotNull();
        assertThat(secondUserKey).isEqualTo(firstUserKey);
    }

}
