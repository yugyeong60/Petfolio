package com.ssafy.petfolio.global.common.response.code;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum GlobalErrorCode implements ErrorCode {
    // common
    INTERNAL_SERVER_ERROR(500, "서버 내부 오류가 발생했습니다."),
    INVALID_INPUT_VALUE(400, "잘못된 입력값입니다."),
    FORBIDDEN(403, "권한이 없습니다."),
    NOT_FOUND(404, "해당 리소스가 존재하지 않습니다."),
    METHOD_NOT_ALLOWED(405, "지원하지 않는 HTTP 메서드입니다."),
    CATEGORY_NOT_FOUND(404, "존재하지 않는 카테고리입니다.."),

    // user
    USER_NOT_FOUND(404, "존재하지 않는 유저입니다."),
    USER_NOT_IN_GROUP(400, "그룹에 속해 있지 않은 사용자입니다."),
    ALREADY_IN_GROUP(400, "이미 그룹에 속한 사용자입니다."),
    EMAIL_ALREADY_EXISTS(400, "이미 사용 중인 이메일입니다."),
    INVALID_LOGIN(401, "이메일 또는 비밀번호가 올바르지 않습니다."),
    UNAUTHORIZED(401, "인증이 필요합니다."),
    INVALID_REFRESH_TOKEN(401, "유효하지 않은 Refresh Token입니다."),
    REFRESH_TOKEN_EXPIRED(401, "Refresh Token이 만료되었습니다. 다시 로그인해 주세요."),
    INVALID_CURRENT_PASSWORD(400, "현재 비밀번호가 올바르지 않습니다."),
    SOCIAL_LOGIN_NO_PASSWORD(400, "소셜 로그인 사용자는 비밀번호를 변경할 수 없습니다."),
    SOCIAL_LOGIN_NOT_SUPPORTED(400, "이미 이메일/비밀번호로 가입된 계정입니다. 일반 로그인을 이용해 주세요."),
    // group
    GROUP_NOT_FOUND(404, "존재하지 않는 모임입니다."),
    GROUP_HOST_ONLY(403, "그룹장만 수행할 수 있습니다."),
    GROUP_INVALID_INVITE_CODE(400, "유효하지 않은 초대 코드입니다."),
    CANNOT_LEAVE_AS_HOST(400, "다른 그룹원이 존재하는 경우 그룹장은 탈퇴할 수 없습니다."),
    TARGET_USER_NOT_IN_GROUP(400, "대상 사용자가 같은 그룹에 속해 있지 않습니다."),
    CANNOT_KICK_HOST(400, "그룹장은 강퇴할 수 없습니다."),
    CANNOT_TRANSFER_TO_SELF(400, "자기 자신에게 그룹장 권한을 위임할 수 없습니다."),

    // pet
    BREED_NOT_FOUND(404, "존재하지 않는 종입니다."),
    PET_NOT_FOUND(404, "존재하지 않은 반려동물입니다."),
    LIFE_STAGE_NOT_FOUND(404, "존재하지 않는 생애주기입니다."),
    INVALID_LIFE_STAGE_FOR_PET(400, "해당 반려동물에게 적용할 수 없는 생애주기입니다."),

    // transaction
    TRANSACTION_NOT_FOUND(404, "존재하지 않는 거래 내역입니다."),
    INVALID_TRANSACTION_SUM(400,"태깅된 펫들의 금액이 총액과 일치하지 않습니다."),
    TRANSACTION_EXCEED(400, "분류된 금액의 총합이 결제 내역의 총합을 초과할 수 없습니다."),
    ALREADY_CLASSIFIED(400, "이미 분류된 내역입니다."),
    NOT_MANUAL_LEDGER(400, "수동으로 등록된 가계부 내역이 아닙니다."),

    // card
    INVALID_CARD_INFO(400, "유효하지 않은 카드 정보입니다."),
    CARD_NOT_FOUND(404, "존재하지 않는 카드입니다."),

    //s3
    FILE_UPLOAD_FAILED(400, "파일 업로드 실패"),
    FILE_DELETE_FAILED(400, "파일 삭제 실패"),

    //consumable
    CONSUMABLE_NOT_FOUND(400, "존재하지 않은 소모품입니다."),

    // email
    EMAIL_CODE_INVALID(400, "인증 코드가 올바르지 않습니다."),
    EMAIL_CODE_EXPIRED(400, "인증 코드가 만료되었습니다. 다시 요청해 주세요."),
    EMAIL_NOT_VERIFIED(400, "이메일 인증이 필요합니다."),
    EMAIL_SEND_FAILED(500, "이메일 발송에 실패했습니다."),
    EMAIL_SEND_LIMIT_EXCEEDED(429, "이메일 발송 횟수를 초과했습니다. 잠시 후 다시 시도해 주세요."),
    EMAIL_VERIFY_LIMIT_EXCEEDED(429, "인증 시도 횟수를 초과했습니다. 잠시 후 다시 시도해 주세요."),

    // account
    DELETED_USER(401, "탈퇴된 계정입니다.");

    // ..

    private final int status;
    private final String message;
}
