package com.ledger.common;

import com.ledger.transaction.TransactionType;

import java.util.List;

/** The categories the app allows. Keep in sync with the frontend. */
public final class Categories {

    public static final List<String> EXPENSE = List.of(
            "Food & drinks", "Transport", "Education", "Bills",
            "Entertainment", "Personal care", "Shopping", "Other");

    public static final List<String> INCOME = List.of(
            "Allowance", "Freelance", "Salary", "Gift", "Other");

    private Categories() {}

    public static boolean isValid(TransactionType type, String category) {
        return (type == TransactionType.INCOME ? INCOME : EXPENSE).contains(category);
    }
}
