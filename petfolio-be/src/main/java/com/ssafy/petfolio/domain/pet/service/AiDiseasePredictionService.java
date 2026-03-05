package com.ssafy.petfolio.domain.pet.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class AiDiseasePredictionService {

    @Transactional
    public void create() {
        // TODO: 비즈니스 로직 구현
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
