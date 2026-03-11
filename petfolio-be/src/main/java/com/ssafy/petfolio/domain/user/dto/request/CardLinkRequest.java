package com.ssafy.petfolio.domain.user.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
public class CardLinkRequest {
    @NotBlank(message = "카드 번호는 필수입니다.")
    private String cardNo;

    @NotBlank(message = "CVC는 필수입니다.")
    private String cvc;
}