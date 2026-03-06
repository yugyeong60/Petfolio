package com.ssafy.petfolio.domain.ledger.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class LedgerPetService {

    @Transactional
    public void create() {
        // TODO: 비즈니스 로직 구현
    }

    public void read(Long id) {
        // TODO: 비즈니스 로직 구현
    }

    @Transactional
    public void update(Long id) {
        // TODO: 비즈니스 로직 구현
    }

    @Transactional
    public void delete(Long id) {
        // TODO: 비즈니스 로직 구현
    }
}
