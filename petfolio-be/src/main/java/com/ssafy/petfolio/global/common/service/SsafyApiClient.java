package com.ssafy.petfolio.global.common.service;

import com.ssafy.petfolio.domain.user.dto.request.SsafyAccountInquiryRequest;
import com.ssafy.petfolio.domain.user.dto.request.SsafyMemberCreateRequest;
import com.ssafy.petfolio.domain.user.dto.response.SsafyAccountInquiryResponse;
import com.ssafy.petfolio.domain.user.dto.response.SsafyMemberCreateResponse;
import com.ssafy.petfolio.global.common.dto.SsafyHeader;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Slf4j
@Component
@RequiredArgsConstructor
public class SsafyApiClient {

    private final RestClient ssafyRestClient;

    @Value("${ssafy.api.key}")
    private String apiKey;

    public SsafyMemberCreateResponse createSsafyAccount(String email) {
        SsafyMemberCreateRequest requestPayload = SsafyMemberCreateRequest.builder()
                .apiKey(apiKey)
                .userId(email)
                .build();

        log.info("SSAFY 계정 생성 API 호출. Target Email: {}", email);

        return ssafyRestClient.post()
                .uri("member/")
                .body(requestPayload)
                .retrieve()
                .onStatus(HttpStatusCode::isError, (request, response) -> {
                    String errorBody = new java.lang.String(response.getBody().readAllBytes(), java.nio.charset.StandardCharsets.UTF_8);
                    log.error("SSAFY API Error Status: {}, Body: {}", response.getStatusCode(), errorBody);
                    throw new BusinessException(GlobalErrorCode.INTERNAL_SERVER_ERROR);
                })
                .body(SsafyMemberCreateResponse.class);
    }

    /**
     * SSAFY 수시입출금 계좌 단건 조회 (DEMAND_DEPOSIT_05)
     */
    public SsafyAccountInquiryResponse inquireDemandDepositAccount(String userKey, String accountNo) {
        String apiName = "inquireDemandDepositAccount";

        SsafyAccountInquiryRequest requestPayload = SsafyAccountInquiryRequest.builder()
                .header(SsafyHeader.create(apiName, apiKey, userKey))
                .accountNo(accountNo)
                .build();

        log.info("SSAFY 계좌 단건 조회 API 호출. Target Account: {}", accountNo);

        return ssafyRestClient.post()
                .uri("edu/demandDeposit/inquireDemandDepositAccount")
                .body(requestPayload)
                .retrieve()
                .onStatus(HttpStatusCode::isError, (request, response) -> {
                    String errorBody = new java.lang.String(response.getBody().readAllBytes(), java.nio.charset.StandardCharsets.UTF_8);
                    log.error("SSAFY API Error Status: {}, Body: {}", response.getStatusCode(), errorBody);
                    throw new BusinessException(GlobalErrorCode.INTERNAL_SERVER_ERROR);
                })
                .body(SsafyAccountInquiryResponse.class); // DTO로 매핑!
    }

}