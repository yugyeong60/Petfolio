package com.ssafy.petfolio.domain.pet.dto.request.gpu;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@NoArgsConstructor
@AllArgsConstructor
public class GpuAnswerRequest {

    @JsonProperty("job_id")
    private String jobId;

    @JsonProperty("pet_id")
    private Integer petId;

    private String status;

    private List<OutputDto> outputs;

    @Getter
    @NoArgsConstructor
    public static class OutputDto {

        @JsonProperty("tag_id")
        private Integer tagId;

        @JsonProperty("output_image_path")
        private String outputImagePath;
    }

}
