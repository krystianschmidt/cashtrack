package de.krystianschmidt.cashtrack.account;

import de.krystianschmidt.cashtrack.account.Accounts.Verified;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.nio.charset.StandardCharsets;
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Registration and sign-in in two steps. The security filters answer /auth/logout. */
@RestController
@RequestMapping("/auth")
class AuthController {

    /** The + at the end keeps the pattern from going back step by step, which fails for very long texts. */
    private static final String USERNAME = "[a-z0-9]+([._-][a-z0-9]+)*+";

    private final Accounts accounts;
    private final UserRepository users;
    private final SignIn signIn;
    private final FailedAttempts failedAttempts;

    AuthController(Accounts accounts, UserRepository users, SignIn signIn, FailedAttempts failedAttempts) {
        this.accounts = accounts;
        this.users = users;
        this.signIn = signIn;
        this.failedAttempts = failedAttempts;
    }

    record RegisterRequest(
            @NotBlank String invitation,
            @NotNull @Size(max = 20) @Pattern(regexp = USERNAME) String username,
            @NotBlank @Size(max = 50) String name,
            @NotNull @Size(min = 12) String password) {

        RegisterRequest {
            username = User.normalizeUsername(username);
        }

        /** The limit of bcrypt. */
        @AssertTrue(message = "must not be longer than 72 bytes")
        boolean isPasswordLength() {
            return password == null || password.getBytes(StandardCharsets.UTF_8).length <= 72;
        }
    }

    record LoginRequest(@NotNull @Size(max = 20) String username, @NotNull String password) {

        LoginRequest {
            username = User.normalizeUsername(username);
        }
    }

    record CodeRequest(@NotNull String code) {
    }

    @GetMapping("/session")
    SessionResponse session(@AuthenticationPrincipal CurrentUser current, Authentication authentication) {
        if (current == null) {
            return SessionResponse.signedOut();
        }
        return users.findById(current.id())
                .map(user -> signIn.isComplete(authentication)
                        ? SessionResponse.done(user, null)
                        : SessionResponse.secondStep(user, SignIn.newKey(authentication)))
                .orElseGet(SessionResponse::signedOut);
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    SessionResponse register(@Valid @RequestBody RegisterRequest body,
            HttpServletRequest request, HttpServletResponse response) {
        User user = failedAttempts.guard(request.getRemoteAddr(),
                () -> accounts.register(body.invitation(), body.username(), body.name(), body.password()));
        signIn.passwordAccepted(user, request, response);
        return SessionResponse.secondStep(user, null);
    }

    @PostMapping("/login")
    SessionResponse login(@Valid @RequestBody LoginRequest body,
            HttpServletRequest request, HttpServletResponse response) {
        User user = failedAttempts.guard(request.getRemoteAddr(), body.username(),
                () -> accounts.checkPassword(body.username(), body.password()));
        signIn.passwordAccepted(user, request, response);
        return SessionResponse.secondStep(user, null);
    }

    @PostMapping("/totp")
    SessionResponse checkCode(@AuthenticationPrincipal CurrentUser current, Authentication authentication,
            @Valid @RequestBody CodeRequest body, HttpServletRequest request, HttpServletResponse response) {
        byte[] newKey = SignIn.newKey(authentication);
        Optional<Verified> result = newKey == null
                ? accounts.checkCode(current.id(), body.code())
                : accounts.replaceSecondFactor(current.id(), newKey, body.code());
        Verified verified = result.orElseThrow(() -> new BadCredentialsException("This code is wrong."));
        if (newKey != null) {
            signIn.endOtherSessions(verified.user(), request);
        }
        signIn.complete(verified.user(), request, response);
        return SessionResponse.done(verified.user(), verified.recoveryCode());
    }

    @PostMapping("/recovery")
    SessionResponse recover(@AuthenticationPrincipal CurrentUser current, @Valid @RequestBody CodeRequest body,
            HttpServletRequest request, HttpServletResponse response) {
        User user = failedAttempts.guard(request.getRemoteAddr(),
                () -> accounts.checkRecoveryCode(current.id(), body.code()));
        byte[] newKey = Totp.newKey();
        signIn.recoveryCodeAccepted(user, newKey, request, response);
        return SessionResponse.secondStep(user, newKey);
    }
}
