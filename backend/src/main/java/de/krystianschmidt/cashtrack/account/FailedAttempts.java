package de.krystianschmidt.cashtrack.account;

import java.net.Inet6Address;
import java.net.InetAddress;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.function.Supplier;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.stereotype.Component;

/** Slows down guessing: after ten failed attempts, a client has to wait until fifteen minutes are over. */
@Component
class FailedAttempts {

    private static final int LIMIT = 10;
    private static final Duration PERIOD = Duration.ofMinutes(15);
    private static final int MAX_CLIENTS = 10_000;

    private final Clock clock;
    private final Map<String, Attempts> attemptsByClient = new LinkedHashMap<>() {
        @Override
        protected boolean removeEldestEntry(Map.Entry<String, Attempts> eldest) {
            return size() > MAX_CLIENTS;
        }
    };

    FailedAttempts(Clock clock) {
        this.clock = clock;
    }

    /**
     * Runs an attempt. It counts as failed when it throws a {@link BadCredentialsException}.
     *
     * @throws TooManyAttemptsException if the client has to wait
     */
    <T> T guard(String address, Supplier<T> attempt) {
        String client = clientOf(address);
        // Counted in advance, so that parallel requests cannot get around the limit
        count(client);
        boolean failed = false;
        try {
            return attempt.get();
        } catch (BadCredentialsException e) {
            failed = true;
            throw e;
        } finally {
            if (!failed) {
                forgive(client);
            }
        }
    }

    private synchronized void count(String client) {
        Instant now = clock.instant();
        Attempts attempts = attemptsByClient.get(client);
        if (attempts == null || !now.isBefore(attempts.end())) {
            attempts = new Attempts(0, now.plus(PERIOD));
        }
        if (attempts.count() >= LIMIT) {
            throw new TooManyAttemptsException(Duration.between(now, attempts.end()));
        }
        attemptsByClient.put(client, new Attempts(attempts.count() + 1, attempts.end()));
    }

    private synchronized void forgive(String client) {
        attemptsByClient.computeIfPresent(client,
                (key, attempts) -> new Attempts(attempts.count() - 1, attempts.end()));
    }

    /** With IPv6, one connection has a whole /64 network of addresses. */
    private static String clientOf(String address) {
        try {
            if (InetAddress.ofLiteral(address) instanceof Inet6Address ipv6) {
                return Arrays.toString(Arrays.copyOf(ipv6.getAddress(), 8));
            }
        } catch (IllegalArgumentException e) {
            // not an IP address, used as it is
        }
        return address;
    }

    private record Attempts(int count, Instant end) {
    }
}
