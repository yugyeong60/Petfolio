package com.ssafy.petfolio.domain.user.service;

import com.ssafy.petfolio.domain.user.dto.response.MyInfoResponse;
import com.ssafy.petfolio.domain.user.entity.Role;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.domain.user.dto.request.CreateGroupRequest;
import com.ssafy.petfolio.domain.user.dto.response.CreateGroupResponse;
import com.ssafy.petfolio.domain.user.repository.UserGroupRepository;
import com.ssafy.petfolio.domain.user.util.InviteCodeGenerator;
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
                .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 유저입니다."));

        if (user.getUserGroup() != null) {
            throw new IllegalArgumentException("이미 그룹에 속한 사용자입니다.");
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