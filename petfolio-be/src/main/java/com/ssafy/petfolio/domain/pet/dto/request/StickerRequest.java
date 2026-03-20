package com.ssafy.petfolio.domain.pet.dto.request;

import lombok.Getter;

@Getter
public class StickerRequest {

    private Long petId;
    private String breed;
    private String imageUrl;

}
