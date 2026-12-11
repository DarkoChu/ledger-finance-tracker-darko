
package com.ledger.summary;

import com.ledger.common.Period;
import com.ledger.transaction.Transaction;
import com.ledger.transaction.TransactionRepository;
import com.ledger.transaction.TransactionType;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/** Totals, category breakdown, and chart series for a period. Powers Overview and Reports. */
@RestController
@RequestMapping("/api/summary")
public class SummaryController {

    public record CategoryTotal(String category, long amount) {}

    public record SeriesPoint(
            String label,
            LocalDate from,
            LocalDate to,
            long income,
            long expense) {}

    public record Summary(
            String period,
            LocalDate from,
            LocalDate to,
            long income,
            long expense,
            long net,
            long moneyLeft,
            int entries,
            List<CategoryTotal> categories,
            List<SeriesPoint> series) {}

    private final TransactionRepository transactions;

    public SummaryController(TransactionRepository transactions) {
        this.transactions = transactions;
    }

    @GetMapping
    public Summary summary(
            @AuthenticationPrincipal String userId,
            @RequestParam(defaultValue = "monthly") String period) {

        LocalDate today = LocalDate.now();
        Period p = Period.resolve(period, today);

        List<Transaction> all =
                transactions.findByUserIdOrderByTxDateDescIdDesc(userId);

        List<Transaction> inPeriod = all.stream()
                .filter(t -> p.contains(t.getTxDate()))
                .toList();

        long income = sum(inPeriod, TransactionType.INCOME);
        long expense = sum(inPeriod, TransactionType.EXPENSE);
        long moneyLeft = sum(all, TransactionType.INCOME)
                - sum(all, TransactionType.EXPENSE);

        List<CategoryTotal> categories = inPeriod.stream()
                .filter(t -> t.getType() == TransactionType.EXPENSE)
                .collect(Collectors.groupingBy(
                        Transaction::getCategory,
                        Collectors.summingLong(Transaction::getAmount)))
                .entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .map(e -> new CategoryTotal(e.getKey(), e.getValue()))
                .toList();

        List<SeriesPoint> series = p.buckets(today).stream()
                .map(b -> new SeriesPoint(
                        b.label(),
                        b.from(),
                        b.to(),
                        sumInRange(all, TransactionType.INCOME, b),
                        sumInRange(all, TransactionType.EXPENSE, b)))
                .toList();

        return new Summary(
                p.name(),
                p.from(),
                p.to(),
                income,
                expense,
                income - expense,
                moneyLeft,
                inPeriod.size(),
                categories,
                series);
    }

    private static long sum(List<Transaction> list, TransactionType type) {
        return list.stream()
                .filter(t -> t.getType() == type)
                .mapToLong(Transaction::getAmount)
                .sum();
    }

    private static long sumInRange(
            List<Transaction> list,
            TransactionType type,
            Period.Bucket b) {

        return list.stream()
                .filter(t -> t.getType() == type && b.contains(t.getTxDate()))
                .mapToLong(Transaction::getAmount)
                .sum();
    }
}
