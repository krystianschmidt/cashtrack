package de.krystianschmidt.cashtrack.account;

import java.time.Clock;
import java.util.Optional;
import java.util.UUID;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** The steps of registration and sign-in. A wrong password or code ends in a {@link BadCredentialsException}. */
@Service
class Accounts {

    /** @param recoveryCode only after the setup of the second factor, otherwise null */
    record Verified(User user, String recoveryCode) {
    }

    private final UserRepository users;
    private final Invitations invitations;
    private final Clock clock;
    private final PasswordEncoder passwordEncoder = PasswordEncoderFactories.createDelegatingPasswordEncoder();
    private final String passwordOfNobody = passwordEncoder.encode(SecretCode.create());

    Accounts(UserRepository users, Invitations invitations, Clock clock) {
        this.users = users;
        this.invitations = invitations;
        this.clock = clock;
    }

    /** If the username is taken, the transaction is undone and the invitation stays valid. */
    @Transactional
    User register(String invitationCode, String username, String name, String password) {
        boolean admin = invitations.redeem(invitationCode)
                .orElseThrow(() -> new BadCredentialsException("This invitation is wrong or has expired."));
        return users.save(new User(
                null, username, name, passwordEncoder.encode(password), admin, SecondFactor.create()));
    }

    User checkPassword(String username, String password) {
        Optional<User> user = users.findByUsername(username);
        // Also takes its time if the user does not exist, so that nobody can find out who does
        boolean correct = passwordEncoder.matches(password, user.map(User::password).orElse(passwordOfNobody));
        return user.filter(found -> correct)
                .orElseThrow(() -> new BadCredentialsException("Wrong username or password."));
    }

    /** Empty if the code is wrong. An exception would undo the counting of the failure. */
    @Transactional
    Optional<Verified> checkCode(UUID userId, String code) {
        User user = users.findWithLockById(userId).orElseThrow();
        SecondFactor secondFactor = user.secondFactor();
        boolean setup = !secondFactor.isConfirmed();
        boolean correct = secondFactor.verify(code, clock.instant());
        String recoveryCode = correct && setup ? secondFactor.createRecoveryCode() : null;
        users.save(user);
        return correct ? Optional.of(new Verified(user, recoveryCode)) : Optional.empty();
    }

    User checkRecoveryCode(UUID userId, String recoveryCode) {
        return users.findById(userId)
                .filter(user -> user.secondFactor().isRecoveryCode(recoveryCode))
                .orElseThrow(() -> new BadCredentialsException("This recovery code is wrong."));
    }

    /**
     * Replaces a lost authenticator app with the first correct code of the new one. Until then, the lost one and
     * the recovery code stay valid. Empty if the code is wrong.
     */
    @Transactional
    Optional<Verified> replaceSecondFactor(UUID userId, byte[] newKey, String code) {
        SecondFactor secondFactor = SecondFactor.withKey(newKey);
        if (!secondFactor.verify(code, clock.instant())) {
            return Optional.empty();
        }
        String recoveryCode = secondFactor.createRecoveryCode();
        User user = users.findWithLockById(userId).orElseThrow();
        return Optional.of(new Verified(users.save(user.withSecondFactor(secondFactor)), recoveryCode));
    }
}
