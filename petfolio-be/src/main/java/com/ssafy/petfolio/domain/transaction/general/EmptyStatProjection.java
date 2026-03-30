package com.ssafy.petfolio.domain.transaction.general;

public record EmptyStatProjection(
        Long averageAmount,
        Long standardDeviation
) implements StatProjection {
    public EmptyStatProjection() {
        this(0L, 0L); // 기본값 0원으로 안전하게 세팅!
    }

    @Override
    public Long getAverageAmount() { return averageAmount; }

    @Override
    public Long getStandardDeviation() { return standardDeviation; }
}
