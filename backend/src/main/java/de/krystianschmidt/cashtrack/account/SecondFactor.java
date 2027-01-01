package de.krystianschmidt.cashtrack.account;

import java.time.Duration;
import java.time.Instant;
import org.springframework.security.crypto.encrypt.BytesEncryptor;

/**
 * The authenticator app of a user. Its key stays encrypted until a code has to be checked, so the recovery code still
 * works when the key cannot be decrypted any more.
 */
final class SecondFactor {

    private static final int FAILURES_BEFORE_LOCK = 5;
    private static final int MAX_DOUBLINGS = 10;

    private final byte[] encryptedKey;
    private boolean confirmed;
    private long lastStep;
    private int failures;
    private Instant lockedUntil;
    private String recoveryCode;

    SecondFactor(byte[] encryptedKey, boolean confirmed, long lastStep, int failures, Instant lockedUntil,
            String recoveryCode) {
        this.encryptedKey = encryptedKey;
        this.confirmed = confirmed;
        this.lastStep = lastStep;
        this.failures = failures;
        this.lockedUntil = lockedUntil;
        this.recoveryCode = recoveryCode;
    }

    static SecondFactor withKey(byte[] encryptedKey) {
        return new SecondFactor(encryptedKey, false, 0, 0, null, null);
    }

    byte[] encryptedKey() {
        return encryptedKey;
    }

    /** Until the first correct code, the user may still have to add the key to the authenticator app. */
    boolean isConfirmed() {
        return confirmed;
    }

    /**
     * Checks a code, which works only once. After five wrong codes, each further one locks the second factor
     * for twice as long.
     *
     * @throws TooManyAttemptsException while it is locked
     */
    boolean verify(String code, Instant now, BytesEncryptor encryptor) {
        if (lockedUntil != null && now.isBefore(lockedUntil)) {
            throw new TooManyAttemptsException(Duration.between(now, lockedUntil));
        }
        byte[] key = encryptor.decrypt(encryptedKey);
        // The clock of the phone may be up to one step off
        long currentStep = Totp.stepAt(now);
        for (long step = Math.max(currentStep - 1, lastStep + 1); step <= currentStep + 1; step++) {
            if (Totp.code(key, step).equals(code)) {
                confirmed = true;
                lastStep = step;
                failures = 0;
                lockedUntil = null;
                return true;
            }
        }
        failures++;
        if (failures >= FAILURES_BEFORE_LOCK) {
            int doublings = Math.min(failures - FAILURES_BEFORE_LOCK, MAX_DOUBLINGS);
            lockedUntil = now.plus(Duration.ofMinutes(1L << doublings));
        }
        return false;
    }

    /** Creates the code that replaces a lost authenticator app. Only its hash is kept. */
    String createRecoveryCode() {
        String code = SecretCode.create();
        recoveryCode = SecretCode.hash(code);
        return code;
    }

    boolean isRecoveryCode(String code) {
        return SecretCode.hash(code).equals(recoveryCode);
    }
}
