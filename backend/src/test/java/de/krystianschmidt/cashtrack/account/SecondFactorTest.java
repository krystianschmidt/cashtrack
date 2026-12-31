package de.krystianschmidt.cashtrack.account;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class SecondFactorTest {

    private static final Instant NOW = Instant.parse("2026-12-31T12:00:00Z");
    private static final String WRONG = "no code";

    private final SecondFactor secondFactor = SecondFactor.create();

    @Test
    void isConfirmedByTheFirstCorrectCode() {
        assertThat(secondFactor.verify(WRONG, NOW)).isFalse();
        assertThat(secondFactor.isConfirmed()).isFalse();

        assertThat(secondFactor.verify(codeAt(NOW), NOW)).isTrue();
        assertThat(secondFactor.isConfirmed()).isTrue();
    }

    @ParameterizedTest
    @ValueSource(longs = {-30, 0, 30})
    void acceptsPhonesWithAnInaccurateClock(long seconds) {
        assertThat(secondFactor.verify(codeAt(NOW.plusSeconds(seconds)), NOW)).isTrue();
    }

    @ParameterizedTest
    @ValueSource(longs = {-60, 60})
    void rejectsOtherCodes(long seconds) {
        assertThat(secondFactor.verify(codeAt(NOW.plusSeconds(seconds)), NOW)).isFalse();
    }

    @Test
    void acceptsNoCodeTwiceAndNoOlderOne() {
        assertThat(secondFactor.verify(codeAt(NOW), NOW)).isTrue();

        assertThat(secondFactor.verify(codeAt(NOW), NOW)).isFalse();
        assertThat(secondFactor.verify(codeAt(NOW.minusSeconds(30)), NOW)).isFalse();
        assertThat(secondFactor.verify(codeAt(NOW.plusSeconds(30)), NOW)).isTrue();
    }

    @Test
    void locksItselfForLongerAndLonger() {
        for (int i = 0; i < 5; i++) {
            assertThat(secondFactor.verify(WRONG, NOW)).isFalse();
        }
        assertLocked(NOW.plusSeconds(59));

        Instant later = NOW.plus(Duration.ofMinutes(1));
        assertThat(secondFactor.verify(WRONG, later)).isFalse();
        assertLocked(later.plusSeconds(119));

        later = later.plus(Duration.ofMinutes(2));
        assertThat(secondFactor.verify(codeAt(later), later)).isTrue();
        assertThat(secondFactor.verify(WRONG, later)).isFalse();
        assertThat(secondFactor.verify(codeAt(later.plusSeconds(30)), later)).isTrue();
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
                .isThrownBy(() -> secondFactor.verify(codeAt(time), time));
    }

    private String codeAt(Instant time) {
        return Totp.code(secondFactor.key(), Totp.stepAt(time));
    }
}
