package com.ssafy.petfolio.domain.pet.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.petfolio.domain.pet.dto.request.PetRegisterRequest;
import com.ssafy.petfolio.domain.pet.dto.request.PetUpdateRequest;
import com.ssafy.petfolio.domain.pet.dto.response.*;
import com.ssafy.petfolio.domain.pet.dto.request.gpu.GpuAnswerRequest;
import com.ssafy.petfolio.domain.pet.dto.response.gpu.GpuRedisCheckResponse;
import com.ssafy.petfolio.domain.pet.entity.*;
import com.ssafy.petfolio.domain.pet.repository.BreedRepository;
import com.ssafy.petfolio.domain.pet.repository.PetRepository;
import com.ssafy.petfolio.domain.pet.repository.StickerRepository;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PetService {

    private final PetRepository petRepository;
    private final BreedRepository breedRepository;
    private final PetAccessValidator petAccessValidator;

    @Transactional
    public List<PetRegisterResponse> registerPet(List<PetRegisterRequest> requests, Integer userId) {

        UserGroup userGroup = petAccessValidator.getUserGroup(userId);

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

        return pets.stream()
            .map(PetRegisterResponse::from)
            .collect(Collectors.toList());

    }

    @Transactional(readOnly = true)
    public List<PetInfoResponse> getPetsByUserId(Integer userId) {

        UserGroup userGroup = petAccessValidator.getUserGroup(userId);
        List<Pet> pets = petRepository.findByUserGroupAndStatus(userGroup, PetStatus.ACTIVE);

        return pets.stream()
                .map(PetInfoResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PetDetailResponse getPetDetail(Integer petId, Integer userId) {

        UserGroup userGroup = petAccessValidator.getUserGroup(userId);
        Pet pet = petAccessValidator.getAuthorizedPet(petId, userGroup);

        return PetDetailResponse.from(pet);
    }

    @Transactional
    public void updatePetDetail(PetUpdateRequest request, Integer petId, Integer userId) {

        UserGroup userGroup = petAccessValidator.getUserGroup(userId);
        Pet pet = petAccessValidator.getAuthorizedPet(petId, userGroup);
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

        UserGroup userGroup = petAccessValidator.getUserGroup(userId);
        Pet pet = petAccessValidator.getAuthorizedPet(petId, userGroup);

        pet.delete();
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
