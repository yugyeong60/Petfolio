package com.ssafy.petfolio.domain.transaction.controller;

import com.ssafy.petfolio.domain.transaction.service.TransactionDetailService;
import com.ssafy.petfolio.global.common.response.ApiResponse;
import com.ssafy.petfolio.global.common.response.code.GlobalSuccessCode;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/transaction-details")
public class TransactionDetailController {

    private final TransactionDetailService transactionDetailService;

}
