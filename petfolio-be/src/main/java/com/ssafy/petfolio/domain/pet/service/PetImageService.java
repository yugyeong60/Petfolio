package com.ssafy.petfolio.domain.pet.service;

import com.ssafy.petfolio.domain.pet.entity.Pet;
import com.ssafy.petfolio.domain.pet.repository.PetRepository;
import com.ssafy.petfolio.global.common.response.code.GlobalErrorCode;
import com.ssafy.petfolio.global.exception.BusinessException;
import com.ssafy.petfolio.global.infra.S3.S3Service;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;


@Slf4j
@Service
@RequiredArgsConstructor
public class PetImageService {

    private final S3Service s3Service;
    private final PetRepository petRepository;

    @Transactional
    public String uploadImage(Integer petId, MultipartFile file) {

        Pet pet = petRepository.findById(petId)
                .orElseThrow(() -> new BusinessException(GlobalErrorCode.PET_NOT_FOUND));

        if (pet.getImageUrl() != null && !pet.getImageUrl().isEmpty()) {
            s3Service.deleteFile(pet.getImageUrl());
            log.info("기존 펫 이미지 삭제 완료: {}", pet.getImageUrl());
        }

        String newImageUrl = s3Service.uploadFile(file, "pets");

        pet.updateImageUrl(newImageUrl);

        return newImageUrl;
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
    }
}
