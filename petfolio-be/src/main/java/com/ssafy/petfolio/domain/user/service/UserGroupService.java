package com.ssafy.petfolio.domain.user.service;

import com.ssafy.petfolio.domain.user.dto.request.JoinGroupRequest;
import com.ssafy.petfolio.domain.user.dto.response.InviteCodeResponse;
import com.ssafy.petfolio.domain.user.dto.response.JoinGroupResponse;
import com.ssafy.petfolio.domain.user.entity.Role;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.domain.user.dto.request.CreateGroupRequest;
import com.ssafy.petfolio.domain.user.dto.response.CreateGroupResponse;
import com.ssafy.petfolio.domain.user.repository.UserGroupRepository;
import com.ssafy.petfolio.domain.user.util.InviteCodeGenerator;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserGroupService {

    private final UserRepository userRepository;
    private final UserGroupRepository userGroupRepository;
    private final InviteCodeGenerator inviteCodeGenerator;

    @Transactional
    public CreateGroupResponse createGroup(Integer userId, CreateGroupRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        if (user.getUserGroup() != null) {
            throw new BusinessException(GlobalErrorCode.ALREADY_IN_GROUP);
        }

        String inviteCode = generateUniqueInviteCode();
        String groupName = resolveGroupName(request.getName(), user);

        UserGroup userGroup = UserGroup.builder()
                .name(groupName)
                .inviteCode(inviteCode)
                .build();

        userGroupRepository.save(userGroup);
        user.assignGroup(userGroup, Role.HOST);

        return CreateGroupResponse.builder()
                .groupId(userGroup.getId())
                .name(userGroup.getName())
                .inviteCode(userGroup.getInviteCode())
                .build();
    }

    @Transactional
    public JoinGroupResponse joinGroup(Integer userId, JoinGroupRequest request) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        if (user.getUserGroup() != null) {
            throw new BusinessException(GlobalErrorCode.ALREADY_IN_GROUP);
        }

        UserGroup userGroup = userGroupRepository.findByInviteCode(request.getInviteCode())
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.GROUP_INVALID_INVITE_CODE));

        user.assignGroup(userGroup, Role.MEMBER);

        return JoinGroupResponse.builder()
                .groupId(userGroup.getId())
                .groupName(userGroup.getName())
                .build();
    }

    @Transactional
    public InviteCodeResponse refreshInviteCode(Integer userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        UserGroup userGroup = user.getUserGroup();
        if (userGroup == null) {
            throw new BusinessException(GlobalErrorCode.USER_NOT_IN_GROUP);
        }

        if (user.getRole() != Role.HOST) {
            throw new BusinessException(GlobalErrorCode.GROUP_HOST_ONLY);
        }

        String inviteCode = generateUniqueInviteCode();
        userGroup.updateInviteCode(inviteCode);

        return InviteCodeResponse.builder()
                .inviteCode(inviteCode)
                .build();
    }

    // group 이름이 null 혹은 공란으로 들어올 경우 기본값 부여
    private String resolveGroupName(String name, User user) {
        if (name != null && !name.isBlank()) {
            return name.trim();
        }

        String nickname = user.getNickname();
        if (nickname != null && !nickname.isBlank()) return user.getNickname().trim() + "의 그룹";
        return user.getName().trim() + "의 그룹";

    }

    private String generateUniqueInviteCode() {
        String inviteCode;

        do {
            inviteCode = inviteCodeGenerator.generate();
        } while (userGroupRepository.existsByInviteCode(inviteCode));

        return inviteCode;
    }

    @Transactional(readOnly = true)
    public InviteCodeResponse getMyInviteCode(Integer userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        UserGroup userGroup = user.getUserGroup();
        if (userGroup == null) {
            throw new BusinessException(GlobalErrorCode.USER_NOT_IN_GROUP);
        }

        return InviteCodeResponse.builder()
                .inviteCode(userGroup.getInviteCode())
                .build();
    }
}