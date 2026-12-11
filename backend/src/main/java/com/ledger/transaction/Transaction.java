
package com.ledger.transaction;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;

@Document(collection = "transactions")
public class Transaction {

    @Id
    private String id;

    @Indexed
    private String userId;

    private TransactionType type;
    private String title;
    private long amount;
    private String category;
    private LocalDate txDate;
    private String note;

    protected Transaction() {}

    public Transaction(String userId, TransactionType type, String title, long amount,
                       String category, LocalDate txDate, String note) {
        this.userId = userId;
        update(type, title, amount, category, txDate, note);
    }

    public void update(TransactionType type, String title, long amount,
                       String category, LocalDate txDate, String note) {
        this.type = type;
        this.title = title;
        this.amount = amount;
        this.category = category;
        this.txDate = txDate;
        this.note = note;
    }

    public String getId() { return id; }
    public String getUserId() { return userId; }
    public TransactionType getType() { return type; }
    public String getTitle() { return title; }
    public long getAmount() { return amount; }
    public String getCategory() { return category; }
    public LocalDate getTxDate() { return txDate; }
    public String getNote() { return note; }
}
