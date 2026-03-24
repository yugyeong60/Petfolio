package com.ssafy.petfolio.domain.user.service;

import com.ssafy.petfolio.domain.user.dto.request.UpdateNicknameRequest;
import com.ssafy.petfolio.domain.user.dto.request.UpdatePasswordRequest;
import com.ssafy.petfolio.domain.user.dto.response.MyInfoResponse;
import com.ssafy.petfolio.domain.user.dto.response.UserImageResponse;
import com.ssafy.petfolio.domain.user.entity.Provider;
import com.ssafy.petfolio.domain.user.entity.Role;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import com.ssafy.petfolio.global.infra.S3.S3Service;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserService {

    private final UserRepository userRepository;
    private final S3Service s3Service;
    private final PasswordEncoder passwordEncoder;

    public MyInfoResponse getMyInfo(Integer userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        return MyInfoResponse.builder()
                .userId(user.getId())
                .email(user.getEmail())
                .nickname(user.getNickname())
                .role(user.getRole())
                .groupId(user.getUserGroup() != null ? user.getUserGroup().getId() : null)
                .groupName(user.getUserGroup() != null ? user.getUserGroup().getName() : null)
                .imageUrl(user.getImageUrl())
                .build();
    }

    // ─── 프로필 이미지 ────────────────────────────────────────────────────────

    @Transactional
    public UserImageResponse uploadProfileImage(Integer userId, MultipartFile file) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        // 기존 이미지 삭제
        if (user.getImageUrl() != null && !user.getImageUrl().isEmpty()) {
            s3Service.deleteFile(user.getImageUrl());
            log.info("기존 프로필 이미지 삭제: userId={}", userId);
        }

        String imageUrl = s3Service.uploadFile(file, "users");
        user.updateImageUrl(imageUrl);

        return UserImageResponse.builder().imageUrl(imageUrl).build();
    }

    @Transactional
    public void deleteProfileImage(Integer userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        if (user.getImageUrl() != null && !user.getImageUrl().isEmpty()) {
            s3Service.deleteFile(user.getImageUrl());
            user.updateImageUrl(null);
            log.info("프로필 이미지 삭제: userId={}", userId);
        }
    }

    // ─── 닉네임 변경 ──────────────────────────────────────────────────────────

    @Transactional
    public void updateNickname(Integer userId, UpdateNicknameRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        user.updateNickname(request.getNickname());
    }

    // ─── 비밀번호 변경 ────────────────────────────────────────────────────────

    @Transactional
    public void updatePassword(Integer userId, UpdatePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        // 소셜 로그인 유저는 비밀번호 변경 불가
        if (user.getProvider() != Provider.LOCAL) {
            throw new BusinessException(GlobalErrorCode.SOCIAL_LOGIN_NO_PASSWORD);
        }

        // 현재 비밀번호 확인
        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BusinessException(GlobalErrorCode.INVALID_CURRENT_PASSWORD);
        }

        user.updatePassword(passwordEncoder.encode(request.getNewPassword()));
    }

    // ─── 회원 탈퇴 ───────────────────────────────────────────────────────────

    @Transactional
    public void withdraw(Integer userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        UserGroup userGroup = user.getUserGroup();

        if (userGroup != null && user.getRole() == Role.HOST) {
            // 그룹장이고 다른 멤버가 있으면 탈퇴 불가
            boolean hasOtherMembers = userRepository.existsByUserGroupAndRoleNot(userGroup, Role.HOST);
            if (hasOtherMembers) {
                throw new BusinessException(GlobalErrorCode.CANNOT_LEAVE_AS_HOST);
            }
            // 그룹장 혼자인 경우 → 그룹 연결 해제 (그룹 자체는 고아 처리 or 별도 삭제)
        }

        user.withdraw();
        log.info("회원 탈퇴 처리: userId={}", userId);
    }
}
