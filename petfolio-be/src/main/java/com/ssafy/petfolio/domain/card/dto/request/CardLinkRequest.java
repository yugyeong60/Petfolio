package com.ssafy.petfolio.domain.card.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.NoArgsConstructor;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "카드사 연동 요청 DTO")
@Getter
@NoArgsConstructor
public class CardLinkRequest {
    @NotBlank(message = "카드 번호는 필수입니다.")
    @Schema(description = "카드 번호", example = "1234-5678-9012-3456")
    @NotBlank(message = "카드 번호는 필수입니다.")
    private String cardNo;

    @Schema(description = "CVC 번호", example = "123")
    @NotBlank(message = "CVC는 필수입니다.")
    private String cvc;
}
