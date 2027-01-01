package de.krystianschmidt.cashtrack.account;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.function.Supplier;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/**
 * How users keep their own account safe. What gives access to it needs the password once more, because someone else
 * could be using their device.
 */
@RestController
@RequestMapping("/account")
class AccountController {

    private final Accounts accounts;
    private final SignIn signIn;
    private final FailedAttempts failedAttempts;

    AccountController(Accounts accounts, SignIn signIn, FailedAttempts failedAttempts) {
        this.accounts = accounts;
        this.signIn = signIn;
        this.failedAttempts = failedAttempts;
    }

    record PasswordRequest(@NotNull String currentPassword, @NotNull @Size(min = 12) String newPassword) {

        @AssertTrue(message = "{password.too-long}")
        boolean isNewPasswordLength() {
            return !Accounts.isTooLong(newPassword);
        }
    }

    record RecoveryCodeRequest(@NotNull String password) {
    }

    record RecoveryCodeResponse(String recoveryCode) {
    }

    /** Signs out the other devices as well, because one of them may be the reason for the new password. */
    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void changePassword(@AuthenticationPrincipal CurrentUser current, @Valid @RequestBody PasswordRequest body,
            HttpServletRequest request) {
        withPassword(current,
                () -> accounts.changePassword(current.id(), body.currentPassword(), body.newPassword()));
        signIn.endOtherSessions(current, request);
    }

    @PostMapping("/recovery-code")
    RecoveryCodeResponse replaceRecoveryCode(@AuthenticationPrincipal CurrentUser current,
            @Valid @RequestBody RecoveryCodeRequest body) {
        return withPassword(current,
                () -> new RecoveryCodeResponse(accounts.replaceRecoveryCode(current.id(), body.password())));
    }

    @DeleteMapping("/other-sessions")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void endOtherSessions(@AuthenticationPrincipal CurrentUser current, HttpServletRequest request) {
        signIn.endOtherSessions(current, request);
    }

    /** With the status 401 for a wrong password, the app would believe that the session is over. */
    private <T> T withPassword(CurrentUser current, Supplier<T> action) {
        try {
            return failedAttempts.guard(current, action);
        } catch (BadCredentialsException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }
}
