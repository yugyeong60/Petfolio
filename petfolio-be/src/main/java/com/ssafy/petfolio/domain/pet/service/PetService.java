package com.ssafy.petfolio.domain.pet.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.petfolio.domain.pet.dto.request.PetRegisterRequest;
import com.ssafy.petfolio.domain.pet.dto.request.PetUpdateRequest;
import com.ssafy.petfolio.domain.pet.dto.request.PetChecklistUpdateRequest;
import com.ssafy.petfolio.domain.pet.dto.response.*;
import com.ssafy.petfolio.domain.pet.dto.request.gpu.GpuAnswerRequest;
import com.ssafy.petfolio.domain.pet.dto.response.gpu.GpuRedisCheckResponse;
import com.ssafy.petfolio.domain.pet.entity.*;
import com.ssafy.petfolio.domain.pet.repository.BreedRepository;
import com.ssafy.petfolio.domain.pet.repository.PetRepository;
import com.ssafy.petfolio.domain.pet.repository.StickerRepository;
import com.ssafy.petfolio.domain.pet.repository.PetLifeStageRepository;
import com.ssafy.petfolio.domain.pet.repository.PetLifeStageChecklistRepository;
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
    private final PetLifeStageRepository petLifeStageRepository;
    private final PetLifeStageChecklistRepository petLifeStageChecklistRepository;
    private final PetLifeStageService petLifeStageService;

    @Transactional
    public List<PetRegisterResponse> registerPet(List<PetRegisterRequest> requests, Integer userId) {

        UserGroup userGroup = petAccessValidator.getUserGroup(userId);

        List<Pet> pets = requests.stream()
            .map(request -> {

                Breed breed = breedRepository.findBySpeciesAndName(request.getSpecies(), request.getBreed())
                    .orElseThrow(() -> new BusinessException(GlobalErrorCode.BREED_NOT_FOUND));

                PetLifeStage petLifeStage = petLifeStageService.determineLifeStage(breed, request.getBirthdate());

                return Pet.builder()
                    .breed(breed)
                    .petLifeStage(petLifeStage)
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

        Breed activeBreed = newBreed != null ? newBreed : pet.getBreed();
        java.time.LocalDate activeBirthdate = request.getBirthdate() != null ? request.getBirthdate() : pet.getBirthdate();
        PetLifeStage updatedLifeStage = petLifeStageService.determineLifeStage(activeBreed, activeBirthdate);
        pet.updateLifeStage(updatedLifeStage);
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
        Species targetSpecies = request.getSpecies() != null ? request.getSpecies()
                : currentPet.getBreed().getSpecies();
        String targetBreedName = request.getBreed() != null ? request.getBreed() : currentPet.getBreed().getName();

        return breedRepository.findBySpeciesAndName(targetSpecies, targetBreedName)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.BREED_NOT_FOUND));
    }

    @Transactional
    public void updateChecklist(Integer petId, Integer lifeStageId, PetChecklistUpdateRequest request, Integer userId) {

        UserGroup userGroup = petAccessValidator.getUserGroup(userId);
        Pet pet = petAccessValidator.getAuthorizedPet(petId, userGroup);

        PetLifeStage lifeStage = petLifeStageRepository.findById(lifeStageId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.LIFE_STAGE_NOT_FOUND));

        java.util.List<PetLifeStage> validStages = petLifeStageRepository.findAllByBreedId(pet.getBreed().getId());
        if (validStages.isEmpty()) {
            validStages = petLifeStageRepository.findAllByBreedIsNull();
        }

        boolean isApplicable = validStages.stream().anyMatch(s -> s.getId().equals(lifeStage.getId()));
        if (!isApplicable) {
            throw new BusinessException(GlobalErrorCode.INVALID_LIFE_STAGE_FOR_PET);
        }

        PetLifeStageChecklist checklist = petLifeStageChecklistRepository.findByPetAndPetLifeStage(pet, lifeStage)
                .orElseGet(() -> PetLifeStageChecklist.builder()
                        .pet(pet)
                        .petLifeStage(lifeStage)
                        .statuses(new java.util.ArrayList<>())
                        .build());

        List<PetLifeStage.ChecklistItem> defaultItems = lifeStage.getChecklist();
        if (defaultItems == null) {
            defaultItems = new java.util.ArrayList<>();
        }

        List<PetChecklistUpdateRequest.ChecklistUpdateItem> requestStatuses = request.getStatuses();
        
        Map<String, Boolean> requestCheckedMap = new java.util.HashMap<>();
        if (requestStatuses != null) {
            java.util.Set<String> validCategories = defaultItems.stream()
                .map(PetLifeStage.ChecklistItem::getCategory)
                .collect(Collectors.toSet());

            for (PetChecklistUpdateRequest.ChecklistUpdateItem reqItem : requestStatuses) {
                if (reqItem.getCategory() == null || !validCategories.contains(reqItem.getCategory())) {
                    throw new BusinessException(GlobalErrorCode.CATEGORY_NOT_FOUND);
                }
                requestCheckedMap.put(reqItem.getCategory(), 
                    reqItem.getIsChecked() != null ? reqItem.getIsChecked() : false);
            }
        }

        // 기존 상태값을 Map으로 로드 (부분 업데이트 지원을 위해)
        Map<String, Boolean> currentCheckedMap = new java.util.HashMap<>();
        if (checklist.getStatuses() != null) {
            for (PetLifeStageChecklist.ItemStatus status : checklist.getStatuses()) {
                currentCheckedMap.put(status.getCategory(), status.getIsChecked());
            }
        }

        List<PetLifeStageChecklist.ItemStatus> updatedStatuses = new java.util.ArrayList<>();
        for (PetLifeStage.ChecklistItem defaultItem : defaultItems) {
            Boolean isChecked;
            if (requestCheckedMap.containsKey(defaultItem.getCategory())) {
                isChecked = requestCheckedMap.get(defaultItem.getCategory());
            } else {
                isChecked = currentCheckedMap.getOrDefault(defaultItem.getCategory(), false);
            }
            
            updatedStatuses.add(PetLifeStageChecklist.ItemStatus.builder()
                    .category(defaultItem.getCategory())
                    .isChecked(isChecked)
                    .build());
        }

        checklist.updateStatuses(updatedStatuses);

        petLifeStageChecklistRepository.save(checklist);
    }
}
