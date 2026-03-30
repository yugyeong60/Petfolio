package com.ssafy.petfolio.domain.pet.service;

import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.domain.pet.dto.response.PetLifeCycleResponse;
import com.ssafy.petfolio.domain.pet.entity.Breed;
import com.ssafy.petfolio.domain.pet.entity.PetLifeStage;
import com.ssafy.petfolio.domain.pet.entity.PetLifeStageChecklist;
import com.ssafy.petfolio.domain.pet.repository.PetLifeStageRepository;
import com.ssafy.petfolio.domain.pet.repository.PetLifeStageChecklistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PetLifeStageService {

    private final PetLifeStageRepository petLifeStageRepository;
    private final PetLifeStageChecklistRepository petLifeStageChecklistRepository;
    private final PetAccessValidator petAccessValidator;

    public PetLifeStage determineLifeStage(Breed breed, java.time.LocalDate birthdate) {
        long ageInMonths = java.time.temporal.ChronoUnit.MONTHS.between(birthdate, java.time.LocalDate.now());
        double ageInYears = ageInMonths / 12.0;

        List<PetLifeStage> breedStages = petLifeStageRepository.findAllByBreedId(breed.getId());
        if (breedStages.isEmpty()) {
            breedStages = petLifeStageRepository.findAllByBreedIsNull();
        }

        final List<PetLifeStage> finalStages = breedStages;

        return finalStages.stream()
                .filter(s -> ageInYears >= s.getAgeMin() && ageInYears < (s.getAgeMax() + 1))
                .findFirst()
                .orElseGet(() -> finalStages.isEmpty() ? null : finalStages.get(finalStages.size() - 1));
    }

    @Transactional(readOnly = true)
    public PetLifeCycleResponse getPetLifeCycleInfo(Integer petId, Integer userId) {

        UserGroup userGroup = petAccessValidator.getUserGroup(userId);
        Pet pet = petAccessValidator.getAuthorizedPet(petId, userGroup);
        Breed breed = pet.getBreed();

        // 2. 해당 품종의 단계 데이터 조회
        List<PetLifeStage> breedStages = petLifeStageRepository.findAllByBreedId(breed.getId());

        // 3. 품종은 있는데 가이드 데이터가 없는 경우 (이것도 에러로 칠지, 기본값으로 갈지 선택 가능)
        if (breedStages.isEmpty()) {
            // 여기서는 안전하게 기본(NULL) 데이터를 찾아보고, 그것도 없으면 에러
            breedStages = petLifeStageRepository.findAllByBreedIsNull();
        }

        // 해당 Pet의 저장된 체크리스트 진행 내역 조회
        List<PetLifeStageChecklist> myChecklists = petLifeStageChecklistRepository.findByPet(pet);
        Map<Integer, Map<String, Boolean>> isCheckedMap = myChecklists.stream()
                .collect(Collectors.toMap(
                        c -> c.getPetLifeStage().getId(),
                        c -> c.getStatuses().stream()
                                .collect(Collectors.toMap(
                                        PetLifeStageChecklist.ItemStatus::getCategory,
                                        PetLifeStageChecklist.ItemStatus::getIsChecked,
                                        (v1, v2) -> v2))));

        // 2. 현재 단계명 찾기
        String currentStageName = "알 수 없음";

        if (pet.getPetLifeStage() != null) {
            currentStageName = pet.getPetLifeStage().getStageType().getDescription();
        } else {
            PetLifeStage dynamicStage = determineLifeStage(breed, pet.getBirthdate());
            if (dynamicStage != null && dynamicStage.getStageType() != null) {
                currentStageName = dynamicStage.getStageType().getDescription();
            }
        }

        // 3. DTO 변환 및 반환
        List<PetLifeCycleResponse.LifeStageDto> lifeStageDtos = breedStages.stream()
                .map(stage -> convertToDto(stage, isCheckedMap))
                .collect(Collectors.toList());

        return PetLifeCycleResponse.builder()
                .currentStageName(currentStageName)
                .lifeStages(lifeStageDtos)
                .build();
    }

    private PetLifeCycleResponse.LifeStageDto convertToDto(PetLifeStage stage,
            Map<Integer, Map<String, Boolean>> isCheckedMap) {
        Map<String, Boolean> stageCheckedMap = isCheckedMap.getOrDefault(stage.getId(),
                java.util.Collections.emptyMap());

        return PetLifeCycleResponse.LifeStageDto.builder()
                .lifeStageId(stage.getId())
                .stageName(stage.getStageType().getDescription())
                .ageRange(stage.getAgeRange())
                .petMessage(PetLifeCycleResponse.PetMessage.builder()
                        .headline(stage.getHeadline())
                        .detail(stage.getDetail())
                        .build())
                .checklist(stage.getChecklist().stream()
                        .map(item -> PetLifeCycleResponse.ChecklistItemDto.builder()
                                .category(item.getCategory())
                                .description(item.getDescription())
                                .isChecked(stageCheckedMap.getOrDefault(item.getCategory(), false))
                                .build())
                        .collect(Collectors.toList()))
                .stageSummary(stage.getStageSummary())
                .build();
    }

}
