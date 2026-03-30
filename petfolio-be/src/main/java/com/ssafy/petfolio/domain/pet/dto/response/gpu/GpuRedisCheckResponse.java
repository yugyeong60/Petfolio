package com.ssafy.petfolio.domain.pet.dto.response.gpu;


import lombok.AllArgsConstructor;
import lombok.Getter;

@Getter
@AllArgsConstructor
public class GpuRedisCheckResponse {
    private String jobId;
    private Integer petId;
    private String breed;
    private String imageUrl;
}
