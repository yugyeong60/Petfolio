package com.ssafy.petfolio.global.common.response.code;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum AuthSuccessCode implements SuccessCode {

    LOGIN_SUCCESS(HttpStatus.OK.value(), "로그인에 성공했습니다."),
    REISSUE_SUCCESS(HttpStatus.OK.value(), "토큰 재발급에 성공했습니다."),
    LOGOUT_SUCCESS(HttpStatus.OK.value(), "로그아웃에 성공했습니다."),
    SIGNUP_SUCCESS(HttpStatus.CREATED.value(), "회원가입에 성공했습니다.");

    private final int status;
    private final String message;
}