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
import java.util.Optional;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.encrypt.BytesEncryptor;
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
    private final BytesEncryptor encryptor;

    AuthController(Accounts accounts, UserRepository users, SignIn signIn, FailedAttempts failedAttempts,
            BytesEncryptor encryptor) {
        this.accounts = accounts;
        this.users = users;
        this.signIn = signIn;
        this.failedAttempts = failedAttempts;
        this.encryptor = encryptor;
    }

    record RegisterRequest(
            @NotBlank String invitation,
            @NotNull @Size(max = 20) @Pattern(regexp = USERNAME) String username,
            @NotBlank @Size(max = 50) String name,
            @NotNull @Size(min = 12) String password) {

        RegisterRequest {
            username = User.normalizeUsername(username);
        }

        @AssertTrue(message = "{password.too-long}")
        boolean isPasswordLength() {
            return !Accounts.isTooLong(password);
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
                        : secondStep(user, SignIn.encryptedNewKey(authentication)))
                .orElseGet(SessionResponse::signedOut);
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    SessionResponse register(@Valid @RequestBody RegisterRequest body,
            HttpServletRequest request, HttpServletResponse response) {
        User user = failedAttempts.guard(request.getRemoteAddr(),
                () -> accounts.register(body.invitation(), body.username(), body.name(), body.password()));
        signIn.passwordAccepted(user, request, response);
        return secondStep(user, null);
    }

    @PostMapping("/login")
    SessionResponse login(@Valid @RequestBody LoginRequest body,
            HttpServletRequest request, HttpServletResponse response) {
        User user = failedAttempts.guard(request.getRemoteAddr(), body.username(),
                () -> accounts.checkPassword(body.username(), body.password()));
        signIn.passwordAccepted(user, request, response);
        return secondStep(user, null);
    }

    @PostMapping("/totp")
    SessionResponse checkCode(@AuthenticationPrincipal CurrentUser current, Authentication authentication,
            @Valid @RequestBody CodeRequest body, HttpServletRequest request, HttpServletResponse response) {
        byte[] encryptedNewKey = SignIn.encryptedNewKey(authentication);
        Optional<Verified> result = encryptedNewKey == null
                ? accounts.checkCode(current.id(), body.code())
                : accounts.replaceSecondFactor(current.id(), encryptedNewKey, body.code());
        Verified verified = result.orElseThrow(() -> new BadCredentialsException("code.wrong"));
        if (encryptedNewKey != null) {
            signIn.endOtherSessions(current, request);
        }
        signIn.complete(verified.user(), request, response);
        return SessionResponse.done(verified.user(), verified.recoveryCode());
    }

    @PostMapping("/recovery")
    SessionResponse recover(@AuthenticationPrincipal CurrentUser current, @Valid @RequestBody CodeRequest body,
            HttpServletRequest request, HttpServletResponse response) {
        User user = failedAttempts.guard(request.getRemoteAddr(),
                () -> accounts.checkRecoveryCode(current.id(), body.code()));
        byte[] encryptedNewKey = accounts.createEncryptedKey();
        signIn.recoveryCodeAccepted(user, encryptedNewKey, request, response);
        return secondStep(user, encryptedNewKey);
    }

    /** @param encryptedNewKey of the authenticator app that is to replace a lost one, or null */
    private SessionResponse secondStep(User user, byte[] encryptedNewKey) {
        SecondFactor secondFactor = user.secondFactor();
        if (encryptedNewKey == null && secondFactor.isConfirmed()) {
            return SessionResponse.totp();
        }
        byte[] encryptedKey = encryptedNewKey == null ? secondFactor.encryptedKey() : encryptedNewKey;
        return SessionResponse.totpSetup(encryptor.decrypt(encryptedKey), user.username());
    }
}
