package com.ssafy.petfolio.domain.pet.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.ssafy.petfolio.domain.pet.dto.request.gpu.GpuAnswerRequest;
import com.ssafy.petfolio.domain.pet.dto.response.PetCategoryImageCheckResponse;
import com.ssafy.petfolio.domain.pet.dto.response.PetImageUploadResponse;
import com.ssafy.petfolio.domain.pet.dto.response.StickerResponse;
import com.ssafy.petfolio.domain.pet.dto.response.gpu.GpuRedisCheckResponse;
import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.pet.entity.PetStatus;
import com.ssafy.petfolio.domain.pet.entity.Sticker;
import com.ssafy.petfolio.domain.pet.repository.PetRepository;
import com.ssafy.petfolio.domain.pet.repository.StickerRepository;
import com.ssafy.petfolio.domain.user.entity.User;
import com.ssafy.petfolio.domain.user.entity.UserGroup;
import com.ssafy.petfolio.domain.user.repository.UserRepository;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import com.ssafy.petfolio.global.infra.S3.S3Service;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;


@Slf4j
@Service
@RequiredArgsConstructor
public class PetImageService {

    private final S3Service s3Service;
    private final ObjectMapper objectMapper;
    private final StringRedisTemplate redisTemplate;
    private final StickerRepository stickerRepository;
    private final PetAccessValidator petAccessValidator;
    private final PetRepository petRepository;

    private static final String PENDING_QUEUE_KEY = "gpu:jobs:pending";

    @Transactional
    public PetImageUploadResponse uploadImageAndCreateJob(Integer petId, MultipartFile file) {

        Pet pet = petRepository.findById(petId)
            .orElseThrow(() -> new BusinessException(GlobalErrorCode.PET_NOT_FOUND));

        if (pet.getImageUrl() != null && !pet.getImageUrl().isEmpty()) {
            s3Service.deleteFile(pet.getImageUrl());
            log.info("기존 펫 이미지 삭제 완료: {}", pet.getImageUrl());
        }

        String newImageUrl = s3Service.uploadFile(file, "pets");

        pet.updateImageUrl(newImageUrl);

        PetCategoryImageCheckResponse jobResponse = createJob(petId);

        return new PetImageUploadResponse(newImageUrl, jobResponse.getJobId());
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
        UserGroup userGroup = petAccessValidator.getUserGroup(userId);
        Pet pet = petAccessValidator.getAuthorizedPet(petId, userGroup);

        List<Sticker> stickers = stickerRepository.findByPetId(pet.getId());
        return stickers.stream()
            .map(StickerResponse::from)
            .collect(Collectors.toList());
    }

    @Transactional
    public void deleteImage(Integer petId) {
        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.PET_NOT_FOUND));

        if (pet.getImageUrl() != null && !pet.getImageUrl().isEmpty()) {
            s3Service.deleteFile(pet.getImageUrl());
            pet.updateImageUrl(null);
            log.info("펫 이미지 삭제 및 DB 갱신 완료: petId={}", petId);
        }

        //카테고리 이미지도 삭제
        stickerRepository.deleteByPetId(petId);
    }

    private PetCategoryImageCheckResponse createJob(Integer petId) {

        String jobId = UUID.randomUUID().toString();
        Pet pet = petRepository.findById(petId)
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

}
