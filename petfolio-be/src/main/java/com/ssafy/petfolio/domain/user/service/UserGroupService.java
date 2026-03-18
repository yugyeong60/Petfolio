package com.ssafy.petfolio.domain.user.service;

import com.ssafy.petfolio.domain.user.dto.request.JoinGroupRequest;
import com.ssafy.petfolio.domain.user.dto.response.GroupMemberResponse;
import com.ssafy.petfolio.domain.user.dto.response.GroupMembersResponse;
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

import java.util.List;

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

    // ─── 그룹원 관리 ────────────────────────────────────────────

    @Transactional(readOnly = true)
    public GroupMembersResponse getGroupMembers(Integer userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        UserGroup userGroup = user.getUserGroup();
        if (userGroup == null) {
            throw new BusinessException(GlobalErrorCode.USER_NOT_IN_GROUP);
        }

        List<GroupMemberResponse> members = userRepository.findAllByUserGroup(userGroup).stream()
                .map(member -> GroupMemberResponse.builder()
                        .userId(member.getId())
                        .name(member.getName())
                        .nickname(member.getNickname())
                        .imageUrl(member.getImageUrl())
                        .role(member.getRole().name())
                        .build())
                .toList();

        return GroupMembersResponse.builder()
                .members(members)
                .build();
    }

    @Transactional
    public void leaveGroup(Integer userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        UserGroup userGroup = user.getUserGroup();
        if (userGroup == null) {
            throw new BusinessException(GlobalErrorCode.USER_NOT_IN_GROUP);
        }

        // HOST인 경우: 다른 MEMBER가 존재하면 탈퇴 불가
        if (user.getRole() == Role.HOST) {
            boolean hasOtherMembers = userRepository.existsByUserGroupAndRoleNot(userGroup, Role.HOST);
            if (hasOtherMembers) {
                throw new BusinessException(GlobalErrorCode.CANNOT_LEAVE_AS_HOST);
            }
            // HOST 혼자 남은 경우 → 그룹 삭제 후 탈퇴
            user.leaveGroup();
            userGroupRepository.delete(userGroup);
        } else {
            user.leaveGroup();
        }
    }

    @Transactional
    public void kickMember(Integer userId, Integer targetUserId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        UserGroup userGroup = user.getUserGroup();
        if (userGroup == null) {
            throw new BusinessException(GlobalErrorCode.USER_NOT_IN_GROUP);
        }

        if (user.getRole() != Role.HOST) {
            throw new BusinessException(GlobalErrorCode.GROUP_HOST_ONLY);
        }

        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        if (target.getUserGroup() == null || !target.getUserGroup().getId().equals(userGroup.getId())) {
            throw new BusinessException(GlobalErrorCode.TARGET_USER_NOT_IN_GROUP);
        }

        // HOST는 강퇴 불가 (자기 자신 포함)
        if (target.getRole() == Role.HOST) {
            throw new BusinessException(GlobalErrorCode.CANNOT_KICK_HOST);
        }

        target.leaveGroup();
    }

    @Transactional
    public void transferHost(Integer userId, Integer targetUserId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        UserGroup userGroup = user.getUserGroup();
        if (userGroup == null) {
            throw new BusinessException(GlobalErrorCode.USER_NOT_IN_GROUP);
        }

        if (user.getRole() != Role.HOST) {
            throw new BusinessException(GlobalErrorCode.GROUP_HOST_ONLY);
        }

        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        if (target.getUserGroup() == null || !target.getUserGroup().getId().equals(userGroup.getId())) {
            throw new BusinessException(GlobalErrorCode.TARGET_USER_NOT_IN_GROUP);
        }

        // 자기 자신에게 위임 불가
        if (userId.equals(targetUserId)) {
            throw new BusinessException(GlobalErrorCode.CANNOT_TRANSFER_TO_SELF);
        }

        // 기존 HOST → MEMBER 강등, 대상 → HOST 승격
        user.changeRole(Role.MEMBER);
        target.changeRole(Role.HOST);
    }

    // ─── private helpers ────────────────────────────────────────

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
}

