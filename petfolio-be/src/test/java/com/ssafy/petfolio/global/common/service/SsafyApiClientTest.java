package com.ssafy.petfolio.global.common.service;

import com.ssafy.petfolio.domain.user.dto.request.SsafyAccountInquiryRequest;
import com.ssafy.petfolio.domain.user.dto.response.SsafyAccountInquiryResponse;
import com.ssafy.petfolio.domain.user.dto.response.SsafyMemberCreateResponse;
import com.ssafy.petfolio.global.common.SsafyApiClient;
import com.ssafy.petfolio.global.common.dto.SsafyHeader;
import org.junit.jupiter.api.Disabled;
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

    @Test
    @DisplayName("SSAFY 금융망 API - 수시입출금 계좌 단건 조회 테스트 (응답 JSON 확인용)")
    void inquireDemandDepositAccount_Success() {
        String userKey = "80223044-edd8-4ec8-9d32-38c417b123ed";

        String accountNo = "0016251994402601";

        // when
        SsafyAccountInquiryResponse responseJson = ssafyApiClient.inquireDemandDepositAccount(userKey, accountNo);

        // then
        System.out.println("====== [SSAFY API 응답 날것의 JSON] ======");
        System.out.println(responseJson);
        System.out.println("==========================================");

        assertThat(responseJson).isNotNull();
    }
}