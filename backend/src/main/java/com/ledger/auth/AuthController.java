
package com.ledger.auth;

import com.ledger.common.SampleDataService;
import com.ledger.security.JwtService;
import com.ledger.user.User;
import com.ledger.user.UserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Locale;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    public record RegisterRequest(
            @NotBlank @Size(max = 80) String name,
            @NotBlank @Email @Size(max = 160) String email,
            @NotBlank @Size(min = 8, max = 72, message = "Use at least 8 characters.") String password) {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}

    public record ProfileRequest(
            @NotBlank @Size(max = 80) String name,
            @NotBlank @Email @Size(max = 160) String email) {}

    public record PasswordRequest(
            @NotBlank String currentPassword,
            @NotBlank @Size(min = 8, max = 72, message = "Use at least 8 characters.") String newPassword) {}

    public record UserView(String id, String name, String email) {}

    public record AuthResponse(String token, UserView user) {}

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final SampleDataService sampleData;

    public AuthController(UserRepository users, PasswordEncoder encoder,
                          JwtService jwt, SampleDataService sampleData) {
        this.users = users;
        this.encoder = encoder;
        this.jwt = jwt;
        this.sampleData = sampleData;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest req) {
        String email = req.email().trim().toLowerCase(Locale.ROOT);

        if (users.existsByEmailIgnoreCase(email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "An account with this email already exists."
            );
        }

        User user = users.save(
                new User(req.name().trim(), email, encoder.encode(req.password()))
        );

        sampleData.seed(user);

        return new AuthResponse(jwt.createToken(user.getId()), view(user));
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest req) {
        User user = users.findByEmailIgnoreCase(req.email().trim())
                .orElseThrow(this::invalidCredentials);

        if (!encoder.matches(req.password(), user.getPasswordHash())) {
            throw invalidCredentials();
        }

        return new AuthResponse(jwt.createToken(user.getId()), view(user));
    }

    @GetMapping("/me")
    public UserView me(@AuthenticationPrincipal String userId) {
        return view(users.findById(userId).orElseThrow(this::invalidCredentials));
    }

    @PutMapping("/me")
    public UserView updateProfile(@AuthenticationPrincipal String userId,
                                  @Valid @RequestBody ProfileRequest req) {
        User user = users.findById(userId).orElseThrow(this::invalidCredentials);
        String email = req.email().trim().toLowerCase(Locale.ROOT);
        users.findByEmailIgnoreCase(email).filter(existing -> !existing.getId().equals(userId))
                .ifPresent(existing -> { throw new ResponseStatusException(HttpStatus.CONFLICT,
                        "An account with this email already exists."); });
        user.setName(req.name().trim());
        user.setEmail(email);
        return view(users.save(user));
    }

    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(@AuthenticationPrincipal String userId,
                               @Valid @RequestBody PasswordRequest req) {
        User user = users.findById(userId).orElseThrow(this::invalidCredentials);
        if (!encoder.matches(req.currentPassword(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect.");
        }
        user.setPasswordHash(encoder.encode(req.newPassword()));
        users.save(user);
    }

    private ResponseStatusException invalidCredentials() {
        return new ResponseStatusException(
                HttpStatus.UNAUTHORIZED,
                "Email or password is incorrect."
        );
    }

    private UserView view(User user) {
        return new UserView(user.getId(), user.getName(), user.getEmail());
    }
}
