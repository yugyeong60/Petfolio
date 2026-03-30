package com.ssafy.petfolio.global.common.dto;

public record SyncTransactionResponse(
        int syncCount,
        String jobId
) {}
