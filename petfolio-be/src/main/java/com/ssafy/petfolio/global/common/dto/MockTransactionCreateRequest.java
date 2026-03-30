package com.ssafy.petfolio.global.common.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class MockTransactionCreateRequest {

    @Schema(description = "카드 번호", example = "1234-5678-9012-3456")
    private String cardNo;

    @Schema(description = "CVC 번호", example = "123")
    private String cvc;

    @Schema(description = "가맹점 ID (SSAFY API 기준)", example = "1")
    private String merchantId;

    @Schema(description = "결제 금액", example = "15000")
    private int paymentBalance;
}
