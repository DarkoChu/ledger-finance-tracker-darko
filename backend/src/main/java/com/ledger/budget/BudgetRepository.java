
package com.ledger.budget;

import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface BudgetRepository extends MongoRepository<Budget, String> {

    List<Budget> findByUserIdOrderByCategoryAsc(String userId);

    Optional<Budget> findByIdAndUserId(String id, String userId);

    Optional<Budget> findByUserIdAndCategory(String userId, String category);

    void deleteByUserId(String userId);
}
