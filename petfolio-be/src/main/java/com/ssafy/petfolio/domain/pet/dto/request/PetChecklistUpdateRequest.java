package com.ssafy.petfolio.domain.pet.dto.request;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.util.List;

@Getter
@NoArgsConstructor
@Schema(description = "체크리스트 상태 업데이트 요청 DTO")
public class PetChecklistUpdateRequest {
    
    @Schema(description = "항목 상태 리스트")
    private List<ChecklistUpdateItem> statuses;

    @Getter
    @NoArgsConstructor
    public static class ChecklistUpdateItem {
        @Schema(description = "카테고리명")
        private String category;
        
        @Schema(description = "체크 여부")
        private Boolean isChecked;
    }
}
