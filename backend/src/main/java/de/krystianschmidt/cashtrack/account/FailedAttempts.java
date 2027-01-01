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

/**
 * Slows down guessing: after too many failed attempts, it takes until the end of fifteen minutes before the next one
 * is possible. An attempt counts as failed when it throws a {@link BadCredentialsException}.
 */
@Component
class FailedAttempts {

    private static final int LIMIT_PER_CLIENT = 10;
    /** Higher, because others can use it up as well and lock a user out. Whoever is signed in stays so. */
    private static final int LIMIT_PER_USERNAME = 30;

    private final Counter clients;
    private final Counter usernames;

    FailedAttempts(Clock clock) {
        clients = new Counter(LIMIT_PER_CLIENT, clock);
        usernames = new Counter(LIMIT_PER_USERNAME, clock);
    }

    /** @throws TooManyAttemptsException if the client has to wait */
    <T> T guard(String address, Supplier<T> attempt) {
        return clients.guard(clientOf(address), attempt);
    }

    /**
     * Also counts the attempts for a username, because an attacker may have many addresses.
     *
     * @throws TooManyAttemptsException if the client or everyone with this username has to wait
     */
    <T> T guard(String address, String username, Supplier<T> attempt) {
        return guard(address, () -> usernames.guard(username, attempt));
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

    private static class Counter {

        private static final Duration PERIOD = Duration.ofMinutes(15);
        private static final int MAX_ENTRIES = 10_000;

        private record Attempts(int count, Instant end) {
        }

        private final int limit;
        private final Clock clock;
        private final Map<String, Attempts> attemptsByKey = new LinkedHashMap<>() {
            @Override
            protected boolean removeEldestEntry(Map.Entry<String, Attempts> eldest) {
                return size() > MAX_ENTRIES;
            }
        };

        Counter(int limit, Clock clock) {
            this.limit = limit;
            this.clock = clock;
        }

        <T> T guard(String key, Supplier<T> attempt) {
            // Counted in advance, so that parallel requests cannot get around the limit
            count(key);
            boolean failed = false;
            try {
                return attempt.get();
            } catch (BadCredentialsException e) {
                failed = true;
                throw e;
            } finally {
                if (!failed) {
                    forgive(key);
                }
            }
        }

        private synchronized void count(String key) {
            Instant now = clock.instant();
            Attempts attempts = attemptsByKey.get(key);
            if (attempts == null || !now.isBefore(attempts.end())) {
                attempts = new Attempts(0, now.plus(PERIOD));
            }
            if (attempts.count() >= limit) {
                throw new TooManyAttemptsException(Duration.between(now, attempts.end()));
            }
            attemptsByKey.put(key, new Attempts(attempts.count() + 1, attempts.end()));
        }

        private synchronized void forgive(String key) {
            attemptsByKey.computeIfPresent(key,
                    (sameKey, attempts) -> new Attempts(attempts.count() - 1, attempts.end()));
        }
    }
}
