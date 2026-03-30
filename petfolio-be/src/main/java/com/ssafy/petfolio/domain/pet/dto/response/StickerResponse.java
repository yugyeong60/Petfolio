package com.ssafy.petfolio.domain.pet.dto.response;

import com.ssafy.petfolio.domain.pet.entity.Sticker;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class StickerResponse {
    
    private Integer categoryId;
    private String imageUrl;

    public static StickerResponse from(Sticker sticker) {
        return StickerResponse.builder()
                .categoryId(sticker.getCategoryId())
                .imageUrl(sticker.getImageUrl())
                .build();
    }
}
