package com.ssafy.petfolio.global.common.response.code;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum GlobalErrorCode implements ErrorCode {
    // common
    INTERNAL_SERVER_ERROR(500, "서버 내부 오류가 발생했습니다."),
    INVALID_INPUT_VALUE(400, "잘못된 입력값입니다."),
    NOT_FOUND(404, "해당 리소스가 존재하지 않습니다."),
    METHOD_NOT_ALLOWED(405, "지원하지 않는 HTTP 메서드입니다."),
    FORBIDDEN_ACCESS(403, "접근 권한이 없습니다."),

    // user
    USER_NOT_FOUND(404, "존재하지 않는 유저입니다."),
    ALREADY_IN_GROUP(400, "이미 그룹에 속한 사용자입니다."),
    EMAIL_ALREADY_EXISTS(400, "이미 사용 중인 이메일입니다."),
    INVALID_LOGIN(401, "이메일 또는 비밀번호가 올바르지 않습니다."),
    // group
    NOT_FOUND_GROUP(404, "존재하지 않는 그룹 입니다."),

    // pet
    NOT_FOUND_BREED(404, "존재하지 않는 종입니다."),
    NOT_FOUND_PET(404, "존재하지 않은 반려동물입니다."),

    // card
    INVALID_CARD_INFO(400, "유효하지 않은 카드 정보입니다.");

    // ..

    private final int status;
    private final String message;
}