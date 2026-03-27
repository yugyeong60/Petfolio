package com.ssafy.petfolio.global.common;

import com.ssafy.petfolio.domain.user.dto.request.*;
import com.ssafy.petfolio.domain.card.dto.request.*;
import com.ssafy.petfolio.domain.card.dto.response.SsafyCardListResponse;
import com.ssafy.petfolio.domain.user.dto.response.*;
import com.ssafy.petfolio.global.common.dto.SsafyHeader;
import com.ssafy.petfolio.global.common.dto.SsafyMerchantResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatusCode;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class SsafyApiClient {

    private final RestClient ssafyRestClient;

    @Value("${ssafy.api.key}")
    private String apiKey;

    public String createSsafyAccount(String email) {
        SsafyMemberCreateRequest requestPayload = SsafyMemberCreateRequest.builder()
                .apiKey(apiKey)
                .userId(email)
                .build();

        try {
            log.info("SSAFY 계정 조회 API 호출 (기가입 확인용). Target: {}", email);
            SsafyMemberSearchResponse searchResponse = ssafyRestClient.post()
                    .uri("member/search")
                    .body(requestPayload)
                    .retrieve()
                    .body(SsafyMemberSearchResponse.class);

            if (searchResponse != null && searchResponse.userKey() != null) {
                log.info("이미 가입된 SSAFY 계정 발견. 기존 userKey 재사용: {}", searchResponse.userKey());
                return searchResponse.userKey();
            }

        } catch (org.springframework.web.client.RestClientResponseException e) {
            if (e.getStatusCode().is4xxClientError()) {
                log.info("SSAFY 계정 미가입 상태 확인 완료. 신규 생성을 진행합니다.");
            } else {
                log.error("SSAFY 조회 API 5xx 장애 발생. Status: {}, Body: {}", e.getStatusCode(), e.getResponseBodyAsString());
                throw new BusinessException(GlobalErrorCode.INTERNAL_SERVER_ERROR);
            }
        }

        log.info("SSAFY 신규 계정 생성 API 호출. Target: {}", email);
        SsafyMemberCreateResponse createResponse = ssafyRestClient.post()
                .uri("member/")
                .body(requestPayload)
                .retrieve()
                .onStatus(org.springframework.http.HttpStatusCode::isError, (request, response) -> {
                    String errorBody = new java.lang.String(response.getBody().readAllBytes(), java.nio.charset.StandardCharsets.UTF_8);
                    log.error("SSAFY 생성 API Error Status: {}, Body: {}", response.getStatusCode(), errorBody);
                    throw new BusinessException(GlobalErrorCode.INTERNAL_SERVER_ERROR);
                })
                .body(SsafyMemberCreateResponse.class);

        return createResponse.getUserKey();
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

        log.info("SSAFY 가맹점 생성 API 호출. Target: {}", merchantName);

        try {
            SsafyMerchantResponse response = ssafyRestClient.post()
                    .uri("edu/creditCard/createMerchant")
                    .body(request)
                    .retrieve()
                    .onStatus(HttpStatusCode::isError, (req, res) -> {
                        String errorBody = new java.lang.String(res.getBody().readAllBytes(), java.nio.charset.StandardCharsets.UTF_8);
                        log.error("SSAFY 가맹점 생성 HTTP 에러 Status: {}, Body: {}", res.getStatusCode(), errorBody);
                        throw new BusinessException(GlobalErrorCode.INTERNAL_SERVER_ERROR);
                    })
                    .body(SsafyMerchantResponse.class);

            if (response != null && response.getHeader() != null) {
                if ("H0000".equals(response.getHeader().getResponseCode())) {
                    List<SsafyMerchantResponse.RecDto> recList = response.getRec();

                    if (recList != null && !recList.isEmpty()) {
                        String merchantId = recList.stream()
                                .filter(rec -> merchantName.equals(rec.getMerchantName()))
                                .map(SsafyMerchantResponse.RecDto::getMerchantId)
                                .findFirst()
                                .orElse(recList.get(0).getMerchantId());

                        log.info("[가맹점 생성 성공] 가맹점명: {}, 가맹점 ID: {}", merchantName, merchantId);
                    } else {
                        log.warn("[가맹점 생성 성공(H0000)이나 REC 데이터 없음] 가맹점명: {}", merchantName);
                    }
                } else {
                    log.error("[가맹점 생성 API 실패] 가맹점명: {}, 응답코드: {}, 에러메시지: {}",
                            merchantName, response.getHeader().getResponseCode(), response.getHeader().getResponseMessage());
                }
            }
        } catch (BusinessException e) {
            // onStatus에서 던진 예외는 그대로 상위로 패스
            throw e;
        } catch (Exception e) {
            log.error("[가맹점 생성 통신 에러] 가맹점명: {}, 에러: {}", merchantName, e.getMessage());
            throw new BusinessException(GlobalErrorCode.INTERNAL_SERVER_ERROR);
        }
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
                .paymentBalance(String.valueOf(paymentBalance)) // 금액은 String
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

    /**
     * 수시입출금 계좌 생성
     */
    public String createDemandDepositAccount(String userKey) {
        String apiName = "createDemandDepositAccount";

        SsafyAccountCreateRequest request = new SsafyAccountCreateRequest(
                SsafyHeader.create(apiName, apiKey, userKey),
                "001-1-a13dce75fb6d4c" // 고정값
        );

        log.info("SSAFY 계좌 생성 API 호출. Target UserKey: {}", userKey);
        SsafyAccountCreateResponse response = ssafyRestClient.post()
                .uri("edu/demandDeposit/createDemandDepositAccount")
                .body(request)
                .retrieve()
                .body(SsafyAccountCreateResponse.class);

        return response.REC().accountNo();
    }

    /**
     * 신용카드 생성
     */
    public SsafyCardCreateResponse.Rec createCreditCard(String userKey, String accountNo) {
        String apiName = "createCreditCard";

        SsafyCardCreateRequest request = new SsafyCardCreateRequest(
                SsafyHeader.create(apiName, apiKey, userKey),
                "1001-2812dfc38f99476", // 고정값 (상품 고유번호)
                accountNo, // 위에서 만든 계좌번호 연결
                "4" // 출금일
        );

        log.info("SSAFY 카드 생성 API 호출. Target AccountNo: {}", accountNo);
        SsafyCardCreateResponse response = ssafyRestClient.post()
                .uri("edu/creditCard/createCreditCard")
                .body(request)
                .retrieve()
                .body(SsafyCardCreateResponse.class);

        return response.REC();
    }
}
