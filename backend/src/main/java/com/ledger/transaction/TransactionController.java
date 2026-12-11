
package com.ledger.transaction;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.ledger.common.Categories;
import com.ledger.common.Period;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

@RestController
@RequestMapping("/api/transactions")
public class TransactionController {

    public record TransactionRequest(
            @NotNull(message = "Choose income or expense.") TransactionType type,
            @NotBlank(message = "Give this entry a short title.") @Size(max = 60) String title,
            @NotNull @Positive(message = "Enter an amount greater than zero.") Long amount,
            @NotBlank(message = "Choose a category.") @Size(max = 40) String category,
            @NotNull(message = "Pick a date.") LocalDate txDate,
            @Size(max = 120) String note) {}

    public record TransactionView(
            String id,
            TransactionType type,
            String title,
            long amount,
            String category,
            LocalDate txDate,
            String note) {

        static TransactionView from(Transaction t) {
            return new TransactionView(
                    t.getId(), t.getType(), t.getTitle(), t.getAmount(),
                    t.getCategory(), t.getTxDate(), t.getNote()
            );
        }
    }

    private final TransactionRepository transactions;

    public TransactionController(TransactionRepository transactions) {
        this.transactions = transactions;
    }

    @GetMapping
    public List<TransactionView> list(
            @AuthenticationPrincipal String userId,
            @RequestParam(defaultValue = "all") String period,
            @RequestParam(defaultValue = "all") String type,
            @RequestParam(required = false) String q) {

        Period p = Period.resolve(period, LocalDate.now());
        String needle = q == null ? "" : q.trim().toLowerCase(Locale.ROOT);
        TransactionType wanted = parseType(type);

        return transactions.findByUserIdOrderByTxDateDescIdDesc(userId).stream()
                .filter(t -> p.name().equals(Period.ALL) || p.contains(t.getTxDate()))
                .filter(t -> wanted == null || t.getType() == wanted)
                .filter(t -> needle.isEmpty()
                        || (t.getTitle() + " " + t.getCategory() + " "
                        + (t.getNote() == null ? "" : t.getNote()))
                        .toLowerCase(Locale.ROOT).contains(needle))
                .map(TransactionView::from)
                .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TransactionView create(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody TransactionRequest req) {

        validateCategory(req);
        validateExpenseBalance(userId, req, null);

        Transaction t = transactions.save(new Transaction(
                userId,
                req.type(),
                req.title().trim(),
                req.amount(),
                req.category(),
                req.txDate(),
                blankToNull(req.note())
        ));

        return TransactionView.from(t);
    }

    @PutMapping("/{id}")
    public TransactionView update(
            @AuthenticationPrincipal String userId,
            @PathVariable String id,
            @Valid @RequestBody TransactionRequest req) {

        validateCategory(req);

        Transaction t = owned(id, userId);
        validateExpenseBalance(userId, req, t);

        t.update(
                req.type(),
                req.title().trim(),
                req.amount(),
                req.category(),
                req.txDate(),
                blankToNull(req.note())
        );

        return TransactionView.from(transactions.save(t));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(
            @AuthenticationPrincipal String userId,
            @PathVariable String id) {

        transactions.delete(owned(id, userId));
    }

    private void validateExpenseBalance(
            String userId,
            TransactionRequest req,
            Transaction existing) {

        if (req.type() != TransactionType.EXPENSE) {
            return;
        }

        List<Transaction> all =
                transactions.findByUserIdOrderByTxDateDescIdDesc(userId);

        // Exclude the old transaction when editing.
        // This prevents its amount from being counted twice.
        long totalIncome = all.stream()
                .filter(t -> existing == null
                        || !t.getId().equals(existing.getId()))
                .filter(t -> t.getType() == TransactionType.INCOME)
                .mapToLong(Transaction::getAmount)
                .sum();

        long totalExpense = all.stream()
                .filter(t -> existing == null
                        || !t.getId().equals(existing.getId()))
                .filter(t -> t.getType() == TransactionType.EXPENSE)
                .mapToLong(Transaction::getAmount)
                .sum();

        long moneyLeft = totalIncome - totalExpense;

        if (req.amount() > moneyLeft) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Insufficient balance. You don't have enough money left for this expense."
            );
        }
    }

    private Transaction owned(String id, String userId) {
        return transactions.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Transaction not found."
                ));
    }

    private static void validateCategory(TransactionRequest req) {
        if (!Categories.isValid(req.type(), req.category())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "“" + req.category() + "” is not a valid category for "
                            + req.type().name().toLowerCase(Locale.ROOT) + "."
            );
        }
    }

    private static TransactionType parseType(String type) {
        if (type == null || type.equalsIgnoreCase("all")) return null;

        try {
            return TransactionType.valueOf(type.toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Type must be all, income or expense."
            );
        }
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }
}
