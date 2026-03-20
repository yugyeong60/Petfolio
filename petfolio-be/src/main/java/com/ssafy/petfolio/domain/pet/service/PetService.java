package com.ssafy.petfolio.domain.pet.service;

import com.ssafy.petfolio.domain.pet.dto.request.PetRegisterRequest;
import com.ssafy.petfolio.domain.pet.dto.request.PetUpdateRequest;
import com.ssafy.petfolio.domain.pet.dto.response.PetDetailResponse;
import com.ssafy.petfolio.domain.pet.dto.response.PetInfoResponse;
import com.ssafy.petfolio.domain.pet.entity.Breed;
import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.pet.entity.PetStatus;
import com.ssafy.petfolio.domain.pet.entity.Species;
import com.ssafy.petfolio.domain.pet.repository.BreedRepository;
import com.ssafy.petfolio.domain.pet.repository.PetRepository;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PetService {

    private final PetRepository petRepository;
    private final BreedRepository breedRepository;
    private final UserRepository userRepository;

    @Transactional
    public List<Pet> registerPet(List<PetRegisterRequest> requests, Integer userId) {

        UserGroup userGroup = getUserGroup(userId);

        List<Pet> pets = requests.stream()
            .map(request -> {

                Breed breed = breedRepository.findBySpeciesAndName(request.getSpecies(), request.getBreed())
                    .orElseThrow(() -> new BusinessException(GlobalErrorCode.BREED_NOT_FOUND));

                return Pet.builder()
                    .breed(breed)
                    .userGroup(userGroup)
                    .name(request.getName())
                    .birthdate(request.getBirthdate())
                    .gender(request.getGender())
                    .weight(request.getWeight())
                    .isNeutered(request.isNeutered())
                    .memo(request.getMemo())
                    .build();
            })
            .collect(Collectors.toList());

        petRepository.saveAll(pets);

        return pets;

    }

    @Transactional(readOnly = true)
    public List<PetInfoResponse> getPetsByUserId(Integer userId) {

        UserGroup userGroup = getUserGroup(userId);
        List<Pet> pets = petRepository.findByUserGroupAndStatus(userGroup, PetStatus.ACTIVE);

        return pets.stream()
                .map(PetInfoResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PetDetailResponse getPetDetail(Integer petId, Integer userId) {

        UserGroup userGroup = getUserGroup(userId);
        Pet pet = getAuthorizedPet(petId, userGroup);

        return PetDetailResponse.from(pet);
    }

    @Transactional
    public void updatePetDetail(PetUpdateRequest request, Integer petId, Integer userId) {

        UserGroup userGroup = getUserGroup(userId);
        Pet pet = getAuthorizedPet(petId, userGroup);
        Breed newBreed = getNewIfHasBreed(request, pet);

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
    public void deletePet(Integer petId, Integer userId) {

        UserGroup userGroup = getUserGroup(userId);
        Pet pet = getAuthorizedPet(petId, userGroup);

        pet.delete();
    }

    public UserGroup getUserGroup(int userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.USER_NOT_FOUND));

        UserGroup userGroup = user.getUserGroup();

        if (userGroup == null) {
            throw new BusinessException(GlobalErrorCode.GROUP_NOT_FOUND);
        }

        return userGroup;
    }

    private Pet getAuthorizedPet(Integer petId, UserGroup userGroup) {
        Pet pet = petRepository.findByIdAndStatus(petId, PetStatus.ACTIVE)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.PET_NOT_FOUND));

        if (!pet.isOwnedBy(userGroup)) {
            throw new BusinessException(GlobalErrorCode.FORBIDDEN);
        }
        return pet;
    }

    private Breed getNewIfHasBreed(PetUpdateRequest request, Pet currentPet) {

        if (request.getSpecies() == null && request.getBreed() == null) {
            return null;
        }
        Species targetSpecies = request.getSpecies() != null ? request.getSpecies() : currentPet.getBreed().getSpecies();
        String targetBreedName = request.getBreed() != null ? request.getBreed() : currentPet.getBreed().getName();

        return breedRepository.findBySpeciesAndName(targetSpecies, targetBreedName)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.BREED_NOT_FOUND));
    }
}
