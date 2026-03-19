package com.ssafy.petfolio.domain.user.dto.response;

public record CardSimpleResponse(
        Integer cardId,
        String cardCompany,
        String cardName,
        String maskedCardNo
) {}
