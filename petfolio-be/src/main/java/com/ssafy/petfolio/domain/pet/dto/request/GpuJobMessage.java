package com.ssafy.petfolio.domain.pet.dto.request;

public record GpuJobMessage(
    String jobId,
    Long petId,
    String breed,
    String imageUrl,
    String status,
    String createdAt
) {}
