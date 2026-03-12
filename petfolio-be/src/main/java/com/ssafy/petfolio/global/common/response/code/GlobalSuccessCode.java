package com.ssafy.petfolio.global.common.response.code;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum GlobalSuccessCode implements SuccessCode {
    // common
    SUCCESS(200, "요청이 성공적으로 수행되었습니다."),
    CREATED(201, "리소스가 성공적으로 생성되었습니다."),


    // user

    // pet

    // card
    CARD_LINK_SUCCESS(200, "카드 연동에 성공하였습니다."),

    // transaction
    TRASACTION_SYNC_SUCCESS(200, "거래 내역 동기화에 성공하였습니다.");

    // ..

    private final int status;
    private final String message;
}