package com.ssafy.petfolio.global.common.service;

import com.ssafy.petfolio.domain.user.dto.response.SsafyMemberCreateResponse;
import com.ssafy.petfolio.global.common.SsafyApiClient;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
class SsafyApiClientTest {

    @Autowired
    private SsafyApiClient ssafyApiClient;

    @Test
    @DisplayName("SSAFY 금융망 API - 사용자 계정 정상 발급 테스트")
    void createSsafyAccount_Success() {
        // given
        String testEmail = "test_" + System.currentTimeMillis() + "@ssafy.com";

        // when
        SsafyMemberCreateResponse response = ssafyApiClient.createSsafyAccount(testEmail);

        // then
        System.out.println("발급된 UserKey: " + response.getUserKey());
        assertThat(response.getUserKey()).isNotNull();
        assertThat(response.getUserId()).isEqualTo(testEmail);
    }

}