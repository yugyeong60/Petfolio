package com.ssafy.petfolio.domain.user.entity;

import java.util.List;

public record GroupMonthlySummaryResponse(
        String yearMonth,
        Long monthlyTotalExpense,
        List<ExpenseStat> categoryExpenses,
        List<ExpenseStat> petExpenses,
        Long commonExpense
) {
    public record ExpenseStat(Integer id, String name, Long amount) {}
}
