package com.ssafy.petfolio.domain.transaction.general;

import java.time.LocalDateTime;

public interface DailyAmountProjection {
    LocalDateTime getTxDate();
    Long getAmount();
}
