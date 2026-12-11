
package com.ledger.common;

import com.ledger.user.User;
import com.ledger.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/demo")
public class DemoController {

    private final SampleDataService sampleData;
    private final UserRepository users;

    public DemoController(SampleDataService sampleData, UserRepository users) {
        this.sampleData = sampleData;
        this.users = users;
    }

    /** Deletes this user's transactions and budgets, then restores the example data. */
    @PostMapping("/reset")
    public void reset(@AuthenticationPrincipal String userId) {
        User user = users.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found."
                ));

        sampleData.reset(user);
    }
}
