package de.krystianschmidt.cashtrack.account;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import de.krystianschmidt.cashtrack.MovableClock;
import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.BadCredentialsException;

class FailedAttemptsTest {

    private static final String CLIENT = "203.0.113.1";

    private final MovableClock clock = new MovableClock();
    private final FailedAttempts failedAttempts = new FailedAttempts(clock);

    @Test
    void blocksAClientAfterTenFailures() {
        fail(CLIENT, 9);
        succeed(CLIENT);
        fail(CLIENT, 1);

        assertBlocked(CLIENT);
        succeed("203.0.113.2");

        clock.advance(Duration.ofMinutes(14));
        assertBlocked(CLIENT);
        clock.advance(Duration.ofMinutes(1));
        succeed(CLIENT);
    }

    @Test
    void allowsFewerFailuresForAUsernameThatManyClientsTry() {
        for (int i = 0; i < 30; i++) {
            failFor("jane", "198.51.100." + i, 1);
        }

        failFor("jane", CLIENT, 2);
        succeedFor("jane", CLIENT);
        failFor("jane", CLIENT, 1);
        assertThatExceptionOfType(TooManyAttemptsException.class).isThrownBy(() -> succeedFor("jane", CLIENT));
        failFor("john", CLIENT, 7);
        assertBlocked(CLIENT);

        clock.advance(Duration.ofMinutes(15));
        failFor("jane", CLIENT, 10);
    }

    @Test
    void doesNotCountOtherErrors() {
        for (int i = 0; i < 20; i++) {
            assertThatExceptionOfType(IllegalStateException.class).isThrownBy(
                    () -> failedAttempts.guard(CLIENT, () -> {
                        throw new IllegalStateException();
                    }));
        }
        succeed(CLIENT);
    }

    @Test
    void treatsAnIpv6NetworkAsOneClient() {
        fail("2001:db8:0:1::1", 5);
        fail("2001:db8:0:1:ffff::2", 5);

        assertBlocked("2001:db8:0:1::3");
        succeed("2001:db8:0:2::1");
    }

    @Test
    void forgetsTheOldestClientsWhenThereAreTooMany() {
        fail(CLIENT, 10);
        for (int i = 0; i < 10_000; i++) {
            fail("client " + i, 1);
        }
        succeed(CLIENT);
    }

    private void fail(String client, int times) {
        for (int i = 0; i < times; i++) {
            assertThatExceptionOfType(BadCredentialsException.class).isThrownBy(
                    () -> failedAttempts.guard(client, FailedAttemptsTest::wrongPassword));
        }
    }

    private void failFor(String username, String client, int times) {
        for (int i = 0; i < times; i++) {
            assertThatExceptionOfType(BadCredentialsException.class).isThrownBy(
                    () -> failedAttempts.guard(client, username, FailedAttemptsTest::wrongPassword));
        }
    }

    private static String wrongPassword() {
        throw new BadCredentialsException("wrong");
    }

    private void succeed(String client) {
        assertThat(failedAttempts.guard(client, () -> "done")).isEqualTo("done");
    }

    private void succeedFor(String username, String client) {
        assertThat(failedAttempts.guard(client, username, () -> "done")).isEqualTo("done");
    }

    private void assertBlocked(String client) {
        assertThatExceptionOfType(TooManyAttemptsException.class).isThrownBy(() -> succeed(client));
    }
}
