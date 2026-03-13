package com.ssafy.petfolio.domain.pet.service;

import com.ssafy.petfolio.domain.pet.dto.Request.PetRegisterRequest;
import com.ssafy.petfolio.domain.pet.dto.Request.PetUpdateRequest;
import com.ssafy.petfolio.domain.pet.dto.Response.PetDetailResponse;
import com.ssafy.petfolio.domain.pet.dto.Response.PetInfoResponse;
import com.ssafy.petfolio.domain.pet.entity.Breed;
import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.pet.entity.PetStatus;
import com.ssafy.petfolio.domain.pet.entity.Species;
import com.ssafy.petfolio.domain.pet.repository.BreedRepository;
import com.ssafy.petfolio.domain.pet.repository.PetRepository;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.domain.user.repository.UserGroupRepository;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PetService {

    private final PetRepository petRepository;
    private final BreedRepository breedRepository;
    private final UserRepository userRepository;

    @Transactional
    public void registerPet(PetRegisterRequest request, Integer userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        UserGroup userGroup = user.getUserGroup();
        if (userGroup == null) {
            throw new BusinessException(GlobalErrorCode.NOT_FOUND_GROUP);
        }

        Breed breed = breedRepository.findBySpeciesAndName(request.getSpecies(), request.getBreed())
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND_BREED));

        Pet pet = Pet.builder()
                .breed(breed)
                .userGroup(userGroup)
                .name(request.getName())
                .birthdate(request.getBirthdate())
                .gender(request.getGender())
                .weight(request.getWeight())
                .isNeutered(request.isNeutered())
                .memo(request.getMemo())
                .build();

        petRepository.save(pet);

    }

    @Transactional(readOnly = true)
    public List<PetInfoResponse> getPetsByUserId(Integer id) {
        User user = userRepository.findById(id).orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        UserGroup userGroup = user.getUserGroup();
        if (userGroup == null) {
            throw new BusinessException(GlobalErrorCode.NOT_FOUND_GROUP);
        }
        List<Pet> pets = petRepository.findByUserGroupAndStatus(userGroup, PetStatus.ACTIVE);

        return pets.stream()
                .map(PetInfoResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PetDetailResponse getPetDetail(Integer id, Integer userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        Pet pet = petRepository.findByIdAndStatus(id, PetStatus.ACTIVE)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND_PET));

        if (user.getUserGroup() == null || !user.getUserGroup().getId().equals(pet.getUserGroup().getId())) {
            throw new BusinessException(GlobalErrorCode.FORBIDDEN_ACCESS);
        }

        return PetDetailResponse.from(pet);
    }

    @Transactional
    public void updatePetDetail(PetUpdateRequest request, Integer id, Integer userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        Pet pet = petRepository.findByIdAndStatus(id, PetStatus.ACTIVE)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND_PET));

        if (user.getUserGroup() == null || !user.getUserGroup().getId().equals(pet.getUserGroup().getId())) {
            throw new BusinessException(GlobalErrorCode.FORBIDDEN_ACCESS);
        }

        Breed newBreed = null;
        if (request.getSpecies() != null || request.getBreed() != null) {
            Species targetSpecies = request.getSpecies() != null ? request.getSpecies() : pet.getBreed().getSpecies();
            String targetBreedName = request.getBreed() != null ? request.getBreed() : pet.getBreed().getName();

            newBreed = breedRepository.findBySpeciesAndName(targetSpecies, targetBreedName)
                    .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND_BREED));
        }

        pet.update(
                newBreed,
                request.getName(),
                request.getGender(),
                request.getBirthdate(),
                request.getWeight(),
                request.getIsNeutered(),
                request.getMemo()
        );

    }

    @Transactional
    public void deletePet(Integer id, Integer userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        Pet pet = petRepository.findByIdAndStatus(id, PetStatus.ACTIVE)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.NOT_FOUND_PET));

        if (user.getUserGroup() == null || !user.getUserGroup().getId().equals(pet.getUserGroup().getId())) {
            throw new BusinessException(GlobalErrorCode.FORBIDDEN_ACCESS);
        }
        pet.delete();
    }
}
