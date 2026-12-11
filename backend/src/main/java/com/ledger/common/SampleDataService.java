
package com.ledger.common;

import com.ledger.budget.Budget;
import com.ledger.budget.BudgetRepository;
import com.ledger.transaction.Transaction;
import com.ledger.transaction.TransactionRepository;
import com.ledger.transaction.TransactionType;
import com.ledger.user.User;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

/** Fills a new account (or a reset account) with example data. */
@Service
public class SampleDataService {

    private final TransactionRepository transactions;
    private final BudgetRepository budgets;

    public SampleDataService(TransactionRepository transactions, BudgetRepository budgets) {
        this.transactions = transactions;
        this.budgets = budgets;
    }

    public void seed(User user) {
        String userId = user.getId();
        LocalDate t = LocalDate.now();

        add(userId, TransactionType.INCOME, "Monthly allowance", 1_500_000, "Allowance", t.minusDays(3), "Monthly support");
        add(userId, TransactionType.INCOME, "Freelance design", 750_000, "Freelance", t.minusDays(10), "Landing page project");
        add(userId, TransactionType.EXPENSE, "Campus cafe", 45_000, "Food & drinks", t, null);
        add(userId, TransactionType.EXPENSE, "Lunch with friends", 65_000, "Food & drinks", t.minusDays(1), null);
        add(userId, TransactionType.EXPENSE, "Cinema night", 90_000, "Entertainment", t.minusDays(2), null);
        add(userId, TransactionType.EXPENSE, "Online transport", 28_000, "Transport", t.minusDays(6), null);
        add(userId, TransactionType.EXPENSE, "Course materials", 125_000, "Education", t.minusDays(7), null);
        add(userId, TransactionType.EXPENSE, "Grocery store", 215_000, "Food & drinks", t.minusDays(8), null);
        add(userId, TransactionType.EXPENSE, "Electricity bill", 180_000, "Bills", t.minusDays(5), null);
        add(userId, TransactionType.EXPENSE, "Haircut", 90_000, "Personal care", t.minusDays(4), null);
        add(userId, TransactionType.EXPENSE, "Textbook", 260_000, "Education", t.minusDays(40), null);
        add(userId, TransactionType.INCOME, "Freelance logo", 600_000, "Freelance", t.minusDays(45), "Logo project");

        budgets.save(new Budget(userId, "Food & drinks", 1_200_000));
        budgets.save(new Budget(userId, "Transport", 500_000));
        budgets.save(new Budget(userId, "Education", 600_000));
        budgets.save(new Budget(userId, "Entertainment", 300_000));
        budgets.save(new Budget(userId, "Bills", 400_000));
    }

    public void reset(User user) {
        transactions.deleteByUserId(user.getId());
        budgets.deleteByUserId(user.getId());
        seed(user);
    }

    private void add(String userId, TransactionType type, String title, long amount,
                     String category, LocalDate date, String note) {
        transactions.save(new Transaction(userId, type, title, amount, category, date, note));
    }
}
