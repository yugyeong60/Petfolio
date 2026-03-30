package com.ssafy.petfolio.domain.pet.service;

import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.pet.entity.PetStatus;
import com.ssafy.petfolio.domain.pet.repository.PetRepository;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class PetAccessValidator {

    private final UserRepository userRepository;
    private final PetRepository petRepository;

    public UserGroup getUserGroup(int userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        UserGroup userGroup = user.getUserGroup();

        if (userGroup == null) {
            throw new BusinessException(GlobalErrorCode.GROUP_NOT_FOUND);
        }

        return userGroup;
    }

    public Pet getAuthorizedPet(Integer petId, UserGroup userGroup) {
        Pet pet = petRepository.findByIdAndStatus(petId, PetStatus.ACTIVE)
            .orElseThrow(() -> new BusinessException(GlobalErrorCode.PET_NOT_FOUND));

        if (!pet.isOwnedBy(userGroup)) {
            throw new BusinessException(GlobalErrorCode.FORBIDDEN);
        }
        return pet;
    }
}
