
package com.ledger.transaction;

import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface TransactionRepository extends MongoRepository<Transaction, String> {

    List<Transaction> findByUserIdOrderByTxDateDescIdDesc(String userId);

    Optional<Transaction> findByIdAndUserId(String id, String userId);

    void deleteByUserId(String userId);
}
