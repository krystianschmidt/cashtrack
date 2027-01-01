package de.krystianschmidt.cashtrack.account;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.security.crypto.encrypt.BytesEncryptor;
import org.springframework.security.crypto.encrypt.Encryptors;

class SecondFactorTest {

    private static final Instant NOW = Instant.parse("2026-12-31T12:00:00Z");
    private static final String WRONG = "no code";

    private final BytesEncryptor encryptor = Encryptors.stronger("only for this test", "0123456789abcdef");
    private final byte[] key = Totp.newKey();
    private final SecondFactor secondFactor = SecondFactor.withKey(encryptor.encrypt(key));

    @Test
    void isConfirmedByTheFirstCorrectCode() {
        assertThat(verify(WRONG, NOW)).isFalse();
        assertThat(secondFactor.isConfirmed()).isFalse();

        assertThat(verify(codeAt(NOW), NOW)).isTrue();
        assertThat(secondFactor.isConfirmed()).isTrue();
    }

    @ParameterizedTest
    @ValueSource(longs = {-30, 0, 30})
    void acceptsPhonesWithAnInaccurateClock(long seconds) {
        assertThat(verify(codeAt(NOW.plusSeconds(seconds)), NOW)).isTrue();
    }

    @ParameterizedTest
    @ValueSource(longs = {-60, 60})
    void rejectsOtherCodes(long seconds) {
        assertThat(verify(codeAt(NOW.plusSeconds(seconds)), NOW)).isFalse();
    }

    @Test
    void acceptsNoCodeTwiceAndNoOlderOne() {
        assertThat(verify(codeAt(NOW), NOW)).isTrue();

        assertThat(verify(codeAt(NOW), NOW)).isFalse();
        assertThat(verify(codeAt(NOW.minusSeconds(30)), NOW)).isFalse();
        assertThat(verify(codeAt(NOW.plusSeconds(30)), NOW)).isTrue();
    }

    @Test
    void locksItselfForLongerAndLonger() {
        for (int i = 0; i < 5; i++) {
            assertThat(verify(WRONG, NOW)).isFalse();
        }
        assertLocked(NOW.plusSeconds(59));

        Instant later = NOW.plus(Duration.ofMinutes(1));
        assertThat(verify(WRONG, later)).isFalse();
        assertLocked(later.plusSeconds(119));

        later = later.plus(Duration.ofMinutes(2));
        assertThat(verify(codeAt(later), later)).isTrue();
        assertThat(verify(WRONG, later)).isFalse();
        assertThat(verify(codeAt(later.plusSeconds(30)), later)).isTrue();
    }

    @Test
    void knowsItsRecoveryCode() {
        assertThat(secondFactor.isRecoveryCode("")).isFalse();

        String code = secondFactor.createRecoveryCode();

        assertThat(secondFactor.isRecoveryCode(code)).isTrue();
        assertThat(secondFactor.isRecoveryCode(SecretCode.create())).isFalse();
    }

    /** Even the correct code is refused then. */
    private void assertLocked(Instant time) {
        assertThatExceptionOfType(TooManyAttemptsException.class)
                .isThrownBy(() -> verify(codeAt(time), time));
    }

    private boolean verify(String code, Instant now) {
        return secondFactor.verify(code, now, encryptor);
    }

    private String codeAt(Instant time) {
        return Totp.code(key, Totp.stepAt(time));
    }
}
