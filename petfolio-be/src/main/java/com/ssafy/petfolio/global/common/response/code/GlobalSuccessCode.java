package com.ssafy.petfolio.global.common.response.code;

import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum GlobalSuccessCode implements SuccessCode {
    // common
    SUCCESS(200, "요청이 성공적으로 수행되었습니다."),

    CREATED(201, "리소스가 성공적으로 생성되었습니다."),

    // auth
    LOGIN_SUCCESS(200, "로그인에 성공했습니다."),
    REFRESH_SUCCESS(200, "토큰 재발급에 성공했습니다."),
    LOGOUT_SUCCESS(200, "로그아웃에 성공했습니다."),
    SIGNUP_SUCCESS(201, "회원가입에 성공했습니다."),

    // user
    GET_MY_INFO_SUCCESS(200, "내 계정 정보 조회에 성공했습니다."),
    UPDATE_NICKNAME_SUCCESS(200, "닉네임 수정에 성공했습니다."),
    UPDATE_PASSWORD_SUCCESS(200, "비밀번호 변경에 성공했습니다."),
    UPDATE_PROFILE_IMAGE_SUCCESS(200, "프로필 이미지 수정에 성공했습니다."),
    DELETE_USER_SUCCESS(200, "회원탈퇴에 성공했습니다."),

    // userGroup
    GROUP_CREATE_SUCCESS(201, "그룹 생성에 성공했습니다."),
    GROUP_INVITE_CODE_READ_SUCCESS(200, "초대 코드 조회에 성공했습니다."),
    GROUP_INVITE_CODE_REFRESH_SUCCESS(200, "초대 코드 재생성에 성공했습니다."),
    GROUP_JOIN_SUCCESS(200, "그룹 가입에 성공했습니다."),
    GROUP_MEMBERS_READ_SUCCESS(200, "그룹원 목록 조회에 성공했습니다."),
    GROUP_LEAVE_SUCCESS(200, "그룹 탈퇴에 성공했습니다."),
    GROUP_KICK_SUCCESS(200, "그룹원 강퇴에 성공했습니다."),
    GROUP_TRANSFER_HOST_SUCCESS(200, "그룹장 권한 위임에 성공했습니다."),

    // pet
    PET_CREATE_SUCCESS(201, "펫 등록에 성공하였습니다."),
    PET_INFO_READ_SUCCESS(200, "펫 목록 조회에 성공하였습니다."),
    PET_INFO_DETAIL_READ_SUCCESS(200, "펫 상세 조회에 성공하였습니다."),
    PET_INFO_DETAIL_UPDATE_SUCCESS(200, "펫 상세 조회 수정에 성공하였습니다."),
    PET_DELETE_SUCCESS(200, "펫 삭제에 성공하였습니다."),

    // card
    CARD_LINK_SUCCESS(200, "카드 연동에 성공하였습니다."),

    // transaction
    TRANSACTION_SYNC_SUCCESS(200, "거래 내역 동기화에 성공하였습니다."),
    TRANSACTION_DETAIL_CREATED(201, "거래 내역 분류에 성공하였습니다."),
    TRANSACTION_DETAIL_UPDATED(200, "거래 내역 분류 수정에 성공하였습니다."),

    // image
    IMAGE_SUCCESS(200, "이미지 업로드에 성공하였습니다."),
    IMAGE_READ_SUCCESS(200, "이미지 조회에 성공하였습니다."),
    IMAGE_DELETE_SUCCESS(200,"이미지 삭제에 성공하였습니다."),

    // consumable
    CONSUMABLE_CREATE_SUCCESS(201, "정기 소모품 등록에 성공하였습니다."),
    CONSUMABLE_INFO_READ_SUCCESS(200, "정기 소모품 목록 조회에 성공하였습니다."),
    CONSUMABLE_INFO_DETAIL_READ_SUCCESS(200, "정기 소모품 상세 조회에 성공하였습니다."),
    CONSUMABLE_UPDATE_SUCCESS(200, "정기 소모품 수정에 성공하였습니다."),
    CONSUMABLE_DELETE_SUCCESS(200, "정기 소모품 삭제에 성공하였습니다."),

    // user profile
    USER_IMAGE_UPDATE_SUCCESS(200, "프로필 이미지 변경에 성공했습니다."),
    USER_IMAGE_DELETE_SUCCESS(200, "프로필 이미지 삭제에 성공했습니다."),
    USER_NICKNAME_UPDATE_SUCCESS(200, "닉네임 변경에 성공했습니다."),
    USER_PASSWORD_UPDATE_SUCCESS(200, "비밀번호 변경에 성공했습니다."),
    USER_WITHDRAW_SUCCESS(200, "회원 탈퇴에 성공했습니다."),

    // email
    EMAIL_SEND_SUCCESS(200, "인증 코드가 발송되었습니다."),
    EMAIL_VERIFY_SUCCESS(200, "이메일 인증이 완료되었습니다."),

    // dashboard
    DASHBOARD_READ_SUCCESS(200, "대시보드 정보 조회에 성공하였습니다."),

    // img
    JOB_PENDING_SUCCESS(202, "성공적으로 이미지 생성 요청이 접수되었습니다."),
    JOB_NO_CONTENT(204, "요청 업무가 존재하지 않습니다."),
    JOB_SUCCESS(200, "요청 업무가 존재합니다."),
    JOB_COMPLETED(201, "이미지 8개가 성공적으로 생성되었습니다.");

    // ..

    private final int status;
    private final String message;
}
