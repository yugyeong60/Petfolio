package com.ssafy.petfolio.domain.pet.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.petfolio.domain.pet.dto.request.PetRegisterRequest;
import com.ssafy.petfolio.domain.pet.dto.request.PetUpdateRequest;
import com.ssafy.petfolio.domain.pet.dto.response.PetCategoryImageCheckResponse;
import com.ssafy.petfolio.domain.pet.dto.response.PetDetailResponse;
import com.ssafy.petfolio.domain.pet.dto.response.PetInfoResponse;
import com.ssafy.petfolio.domain.pet.dto.response.StickerResponse;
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
    private final UserRepository userRepository;
    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;
    private final StickerRepository stickerRepository;

    private static final String PENDING_QUEUE_KEY = "gpu:jobs:pending";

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

    @Transactional
    public void deleteStickersByPetId(Integer petId) {
        stickerRepository.deleteByPetId(petId);
    }

    @Transactional(readOnly = true)
    public PetCategoryImageCheckResponse createJob(Integer petId) {

        String jobId = UUID.randomUUID().toString();
        Pet pet = petRepository.findById(petId.intValue())
            .orElseThrow(() -> new BusinessException(GlobalErrorCode.PET_NOT_FOUND));


        GpuRedisCheckResponse jobDto = new GpuRedisCheckResponse(
            jobId,
            petId,
            pet.getBreed().getName(),
            pet.getImageUrl()
        );

        try {
            String jsonJobData = objectMapper.writeValueAsString(jobDto);
            redisTemplate.opsForList().rightPush(PENDING_QUEUE_KEY, jsonJobData);

        } catch (JsonProcessingException e) {
            throw new RuntimeException("Redis 작업 큐 적재 실패", e);
        }

        return new PetCategoryImageCheckResponse(jobId, "PENDING");
    }

    public GpuRedisCheckResponse getPendingJob() {

        String jsonJobData = redisTemplate.opsForList().leftPop(PENDING_QUEUE_KEY);

        if (jsonJobData == null) {
            return null;
        }

        try {
            return objectMapper.readValue(jsonJobData, GpuRedisCheckResponse.class);
            // 💡 고도화 팁: 여기서 작업을 반환하기 전에 "PROCESSING" 상태를
            // Redis의 다른 공간(Hash)에 기록해두면 작업 유실을 완벽히 방어할 수 있습니다.

        } catch (Exception e) {
            throw new BusinessException(GlobalErrorCode.INTERNAL_SERVER_ERROR);
        }
    }

    @Transactional
    public void completeJob(String jobId, GpuAnswerRequest requestDto) {

        Pet pet = petRepository.findById(requestDto.getPetId())
            .orElseThrow(() -> new BusinessException(GlobalErrorCode.PET_NOT_FOUND));

        // 2. 8개의 결과물을 Sticker 엔티티 리스트로 변환
        List<Sticker> stickers = new ArrayList<>();

        for (GpuAnswerRequest.OutputDto output : requestDto.getOutputs()) {

            Sticker sticker = Sticker.builder()
                .pet(pet)
                .categoryId(output.getTagId())
                .imageUrl(output.getOutputImagePath())
                .build();

            stickers.add(sticker);
        }

        stickerRepository.saveAll(stickers);

        // 4. (선택) Redis에 PENDING/PROCESSING으로 남아있던 상태 정리 로직 추가
        // redisTemplate.opsForHash().delete("gpu:jobs:processing", jobId);

        System.out.println("✅ [작업 완료] Job ID: " + jobId + " / 8개 스티커 DB 저장 완료!");

    }

    @Transactional(readOnly = true)
    public List<StickerResponse> getPetStickers(Integer petId, Integer userId) {
        UserGroup userGroup = getUserGroup(userId);
        Pet pet = getAuthorizedPet(petId, userGroup);
        
        List<Sticker> stickers = stickerRepository.findByPetId(pet.getId());
        return stickers.stream()
                .map(StickerResponse::from)
                .collect(Collectors.toList());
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
