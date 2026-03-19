package com.ssafy.petfolio.domain.transaction.controller;

import com.ssafy.petfolio.domain.transaction.service.TransactionDetailPetService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "TransactionDetailPet", description = "거래 상세 - 반려동물 매핑 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/transaction-detail-pets")
public class TransactionDetailPetController {

    private final TransactionDetailPetService transactionDetailPetService;
}
