package com.ssafy.petfolio.global.common;

import com.ssafy.petfolio.domain.user.dto.request.*;
import com.ssafy.petfolio.domain.user.dto.response.SsafyCardListResponse;
import com.ssafy.petfolio.domain.user.dto.response.SsafyMemberCreateResponse;
import com.ssafy.petfolio.domain.user.dto.response.SsafyTransactionHistoryResponse;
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
     * SSAFY 카드 목록 조회 (CREDIT_CARD_07)
     */
    public SsafyCardListResponse inquireSignUpCreditCardList(String userKey) {
        String apiName = "inquireSignUpCreditCardList";

        SsafyCardListRequest requestPayload = SsafyCardListRequest.builder()
                .header(SsafyHeader.create(apiName, apiKey, userKey))
                .build();

        log.info("SSAFY 카드 목록 조회 API 호출. Target UserKey: {}", userKey);

        return ssafyRestClient.post()
                .uri("edu/creditCard/inquireSignUpCreditCardList")
                .body(requestPayload)
                .retrieve()
                .onStatus(HttpStatusCode::isError, (request, response) -> {
                    String errorBody = new java.lang.String(response.getBody().readAllBytes(), java.nio.charset.StandardCharsets.UTF_8);
                    log.error("SSAFY API Error Status: {}, Body: {}", response.getStatusCode(), errorBody);
                    throw new BusinessException(GlobalErrorCode.INTERNAL_SERVER_ERROR);
                })
                .body(SsafyCardListResponse.class);
    }

    public void createMerchant(String merchantName) {
        String apiName = "createMerchant";
        SsafyMerchantRequest request = SsafyMerchantRequest.builder()
                .header(SsafyHeader.create(apiName, apiKey, ""))
                .categoryId("CG-9ca85f66311a23d") // 카테고리 고정 (생활)
                .merchantName(merchantName)
                .build();
    }

    /**
     * 신용카드 결제 생성 (CREDIT_CARD_04)
     */
    public void createCreditCardTransaction(String userKey, String cardNo, String cvc, String merchantId, int paymentBalance) {
        String apiName = "createCreditCardTransaction";

        SsafyTransactionRequest request = SsafyTransactionRequest.builder()
                .header(SsafyHeader.create(apiName, apiKey, userKey))
                .cardNo(cardNo)
                .cvc(cvc)
                .merchantId(merchantId)
                .paymentBalance(String.valueOf(paymentBalance)) // 금액은 String으로 쏴야 해
                .build();

        ssafyRestClient.post()
                .uri("edu/creditCard/createCreditCardTransaction")
                .body(request)
                .retrieve()
                .body(Void.class);
    }

    /**
     * 신용카드 승인내역 조회 (CREDIT_CARD_06 등)
     */
    public SsafyTransactionHistoryResponse getTransactionHistory(String userKey, String cardNo, String cvc, String startDate, String endDate) {
        String apiName = "inquireCreditCardTransactionList";

        SsafyTransactionHistoryRequest request = SsafyTransactionHistoryRequest.builder()
                .header(SsafyHeader.create(apiName, apiKey, userKey))
                .cardNo(cardNo)
                .cvc(cvc)
                .startDate(startDate)
                .endDate(endDate)
                .build();

        return ssafyRestClient.post()
                .uri("edu/creditCard/inquireCreditCardTransactionList")
                .body(request)
                .retrieve()
                .body(SsafyTransactionHistoryResponse.class);
    }
}