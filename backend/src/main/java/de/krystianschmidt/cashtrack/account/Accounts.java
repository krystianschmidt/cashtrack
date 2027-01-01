package de.krystianschmidt.cashtrack.account;

import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.util.Optional;
import java.util.UUID;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.encrypt.BytesEncryptor;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * The steps of registration and sign-in, and what can be changed later. A wrong password or code ends in a
 * {@link BadCredentialsException}.
 */
@Service
class Accounts {

    /** @param recoveryCode only after the setup of the second factor, otherwise null */
    record Verified(User user, String recoveryCode) {
    }

    private final UserRepository users;
    private final Invitations invitations;
    private final BytesEncryptor encryptor;
    private final Clock clock;
    private final PasswordEncoder passwordEncoder = PasswordEncoderFactories.createDelegatingPasswordEncoder();
    private final String passwordOfNobody = passwordEncoder.encode(SecretCode.create());

    Accounts(UserRepository users, Invitations invitations, BytesEncryptor encryptor, Clock clock) {
        this.users = users;
        this.invitations = invitations;
        this.encryptor = encryptor;
        this.clock = clock;
    }

    /** Bcrypt has this limit. */
    static boolean isTooLong(String password) {
        return password != null && password.getBytes(StandardCharsets.UTF_8).length > 72;
    }

    /** If the username is taken, the transaction is undone and the invitation stays valid. */
    @Transactional
    User register(String invitationCode, String username, String name, String password) {
        boolean admin = invitations.redeem(invitationCode)
                .orElseThrow(() -> new BadCredentialsException("invitation.invalid"));
        return users.save(new User(null, username, name, passwordEncoder.encode(password), admin,
                SecondFactor.withKey(createEncryptedKey())));
    }

    User checkPassword(String username, String password) {
        Optional<User> user = users.findByUsername(username);
        // Also takes its time if the user does not exist, so that nobody can find out who does
        boolean correct = passwordEncoder.matches(password, user.map(User::password).orElse(passwordOfNobody));
        return user.filter(found -> correct)
                .orElseThrow(() -> new BadCredentialsException("login.failed"));
    }

    /** Empty if the code is wrong. An exception would undo the counting of the failure. */
    @Transactional
    Optional<Verified> checkCode(UUID userId, String code) {
        User user = users.findWithLockById(userId).orElseThrow();
        SecondFactor secondFactor = user.secondFactor();
        boolean setup = !secondFactor.isConfirmed();
        boolean correct = secondFactor.verify(code, clock.instant(), encryptor);
        String recoveryCode = correct && setup ? secondFactor.createRecoveryCode() : null;
        users.save(user);
        return correct ? Optional.of(new Verified(user, recoveryCode)) : Optional.empty();
    }

    User checkRecoveryCode(UUID userId, String recoveryCode) {
        return users.findById(userId)
                .filter(user -> user.secondFactor().isRecoveryCode(recoveryCode))
                .orElseThrow(() -> new BadCredentialsException("recovery-code.wrong"));
    }

    /** For a new authenticator app. */
    byte[] createEncryptedKey() {
        return encryptor.encrypt(Totp.newKey());
    }

    /**
     * Replaces a lost authenticator app with the first correct code of the new one. Until then, the lost one and
     * the recovery code stay valid. Empty if the code is wrong.
     */
    @Transactional
    Optional<Verified> replaceSecondFactor(UUID userId, byte[] encryptedNewKey, String code) {
        SecondFactor secondFactor = SecondFactor.withKey(encryptedNewKey);
        if (!secondFactor.verify(code, clock.instant(), encryptor)) {
            return Optional.empty();
        }
        String recoveryCode = secondFactor.createRecoveryCode();
        User user = users.findWithLockById(userId).orElseThrow();
        return Optional.of(new Verified(users.save(user.withSecondFactor(secondFactor)), recoveryCode));
    }

    @Transactional
    User changePassword(UUID userId, String currentPassword, String newPassword) {
        User user = findByPassword(userId, currentPassword);
        return users.save(user.withPassword(passwordEncoder.encode(newPassword)));
    }

    /** The previous recovery code is worth nothing any more then. */
    @Transactional
    String replaceRecoveryCode(UUID userId, String password) {
        User user = findByPassword(userId, password);
        String recoveryCode = user.secondFactor().createRecoveryCode();
        users.save(user);
        return recoveryCode;
    }

    private User findByPassword(UUID userId, String password) {
        return users.findWithLockById(userId)
                .filter(user -> passwordEncoder.matches(password, user.password()))
                .orElseThrow(() -> new BadCredentialsException("password.wrong"));
    }
}
