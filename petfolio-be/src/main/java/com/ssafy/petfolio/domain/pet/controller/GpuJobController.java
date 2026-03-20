package com.ssafy.petfolio.domain.pet.controller;

import com.ssafy.petfolio.domain.pet.dto.request.GpuJobMessage;
import com.ssafy.petfolio.domain.pet.dto.request.StickerRequest;
import com.ssafy.petfolio.domain.pet.service.RedisStreamProducer;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.UUID;

@Tag(name = "Pet", description = "반려동물 이미지 생성 API")
@RestController
@RequiredArgsConstructor
public class GpuJobController {

    private final RedisStreamProducer redisStreamProducer;

    @PostMapping("/api/pets/generate-image")
    public ResponseEntity<String> requestImageGeneration(@RequestBody StickerRequest request) {
        //  Job ID 및 생성 시간 등 세팅
        String jobId = UUID.randomUUID().toString();
        String currentTime = LocalDateTime.now().toString();

        GpuJobMessage jobMessage = new GpuJobMessage(
            jobId,
            request.getPetId(),
            request.getBreed(),
            request.getImageUrl(),
            "PENDING",
            currentTime
        );

        redisStreamProducer.sendJob(jobMessage);

        return ResponseEntity.ok("이미지 생성 작업이 접수되었습니다. Job ID: " + jobId);
    }
}
