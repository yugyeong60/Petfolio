package com.ssafy.petfolio.domain.pet.dto.response;
import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class PetLifeCycleResponse {
    private String currentStageName; // 현재 해당하는 단계 이름 (예: "청년기")
    private List<LifeStageDto> lifeStages; // 전체 4단계 리스트

    @Getter
    @Builder
    public static class LifeStageDto {
        private Integer lifeStageId;
        private String stageName;
        private String ageRange;
        private PetMessage petMessage;
        private List<ChecklistItemDto> checklist;
        private String stageSummary;
    }

    @Getter
    @Builder
    public static class PetMessage {
        private String headline;
        private String detail;
    }

    @Getter
    @Builder
    public static class ChecklistItemDto {
        private String category;
        private String description;
        private Boolean isChecked;
    }
}

