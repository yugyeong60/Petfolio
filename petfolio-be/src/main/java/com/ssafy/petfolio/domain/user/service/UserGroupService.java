package com.ssafy.petfolio.domain.user.service;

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

        UserGroup userGroup = UserGroup.builder()
                .name(request.getName())
                .inviteCode(inviteCode)
                .build();

        userGroupRepository.save(userGroup);

        user.assignGroup(userGroup, Role.HOST);

        return new CreateGroupResponse(
                userGroup.getId(),
                userGroup.getName(),
                userGroup.getInviteCode()
        );
    }

    private String generateUniqueInviteCode() {
        String inviteCode;

        do {
            inviteCode = inviteCodeGenerator.generate();
        } while (userGroupRepository.existsByInviteCode(inviteCode));

        return inviteCode;
    }
}