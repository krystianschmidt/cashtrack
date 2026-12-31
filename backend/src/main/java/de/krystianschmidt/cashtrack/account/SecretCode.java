package de.krystianschmidt.cashtrack.account;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.util.HexFormat;
import java.util.Locale;

/**
 * Random codes for people to type in, such as ABCD-EFGH-IJKL-MNOP. With 80 random bits they cannot be guessed,
 * so a plain hash is enough to store them.
 */
final class SecretCode {

    private static final int BYTES = 10;
    private static final SecureRandom RANDOM = new SecureRandom();

    private SecretCode() {
    }

    static String create() {
        byte[] bytes = new byte[BYTES];
        RANDOM.nextBytes(bytes);
        return Base32.encode(bytes).replaceAll(".{4}(?=.)", "$0-");
    }

    static String hash(String code) {
        String normalized = code.replaceAll("[\\s-]", "").toUpperCase(Locale.ROOT);
        try {
            MessageDigest sha256 = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(sha256.digest(normalized.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
