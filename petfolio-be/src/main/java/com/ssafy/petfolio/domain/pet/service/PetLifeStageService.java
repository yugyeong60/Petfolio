package com.ssafy.petfolio.domain.pet.service;

import com.ssafy.petfolio.domain.pet.dto.response.PetLifeCycleResponse;
import com.ssafy.petfolio.domain.pet.entity.Breed;
import com.ssafy.petfolio.domain.pet.entity.PetLifeStage;
import com.ssafy.petfolio.domain.pet.repository.BreedRepository;
import com.ssafy.petfolio.domain.pet.repository.PetLifeStageRepository;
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
public class PetLifeStageService {

    private final PetLifeStageRepository petLifeStageRepository;
    private final BreedRepository breedRepository;

    @Transactional(readOnly = true)
    public PetLifeCycleResponse getPetLifeCycleInfo(String breedName, Integer age) {

        Breed breed = breedRepository.findByName(breedName)
            .orElseThrow(() -> new BusinessException(GlobalErrorCode.BREED_NOT_FOUND));

        // 2. 해당 품종의 단계 데이터 조회
        List<PetLifeStage> breedStages = petLifeStageRepository.findAllByBreedId(breed.getId());

        // 3. 품종은 있는데 가이드 데이터가 없는 경우 (이것도 에러로 칠지, 기본값으로 갈지 선택 가능)
        if (breedStages.isEmpty()) {
            // 여기서는 안전하게 기본(NULL) 데이터를 찾아보고, 그것도 없으면 에러
            breedStages = petLifeStageRepository.findAllByBreedIsNull();
        }

        // 2. 현재 나이에 해당하는 단계명 찾기 (Stream API)
        String currentStageName = breedStages.stream()
            .filter(s -> age >= s.getAgeMin() && age <= s.getAgeMax())
            .map(s -> s.getStageType().getDescription())
            .findFirst()
            .orElse("알 수 없음");

        // 3. DTO 변환 및 반환
        List<PetLifeCycleResponse.LifeStageDto> lifeStageDtos = breedStages.stream()
            .map(this::convertToDto)
            .collect(Collectors.toList());

        return PetLifeCycleResponse.builder()
            .currentStageName(currentStageName)
            .lifeStages(lifeStageDtos)
            .build();

    }

    private PetLifeCycleResponse.LifeStageDto convertToDto(PetLifeStage stage) {
        return PetLifeCycleResponse.LifeStageDto.builder()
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
                    .build())
                .collect(Collectors.toList()))
            .stageSummary(stage.getStageSummary())
            .build();
    }

}
