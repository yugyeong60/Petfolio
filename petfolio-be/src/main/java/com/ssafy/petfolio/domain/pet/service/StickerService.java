package com.ssafy.petfolio.domain.pet.service;

import com.ssafy.petfolio.domain.pet.repository.StickerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class StickerService {

    private final StickerRepository stickerRepository;

    @Transactional
    public void create(Integer petId) {
        // TODO: AI 이미지 생성 및 스티커 저장 로직 구현
    }

    public void read(Integer id) {
        // TODO: 비즈니스 로직 구현
    }

    @Transactional
    public void update(Integer id) {
        // TODO: 비즈니스 로직 구현
    }

    @Transactional
    public void delete(Integer id) {
        // TODO: 비즈니스 로직 구현
    }
}