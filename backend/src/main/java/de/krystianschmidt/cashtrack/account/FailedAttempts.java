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
    /** From here on, {@link #LIMIT_UNDER_ATTACK} applies, because an attacker may have many addresses. */
    private static final int LIMIT_PER_USERNAME = 30;
    /** Applies to each client and not to the username itself, so that nobody can lock its owner out. */
    private static final int LIMIT_UNDER_ATTACK = 3;

    private final Counter clients;
    private final Counter usernames;

    FailedAttempts(Clock clock) {
        clients = new Counter(clock);
        usernames = new Counter(clock);
    }

    /** @throws TooManyAttemptsException if the client has to wait */
    <T> T guard(String address, Supplier<T> attempt) {
        return clients.guard(clientOf(address), LIMIT_PER_CLIENT, attempt);
    }

    /**
     * Allows fewer attempts if there have been many for the same username.
     *
     * @throws TooManyAttemptsException if the client has to wait
     */
    <T> T guard(String address, String username, Supplier<T> attempt) {
        int limit = usernames.failures(username) < LIMIT_PER_USERNAME ? LIMIT_PER_CLIENT : LIMIT_UNDER_ATTACK;
        return clients.guard(clientOf(address), limit, () -> usernames.guard(username, Integer.MAX_VALUE, attempt));
    }

    /**
     * For the password of someone who is signed in already.
     *
     * @throws TooManyAttemptsException if the user has to wait
     */
    <T> T guard(CurrentUser user, Supplier<T> attempt) {
        return clients.guard(user.getName(), LIMIT_PER_CLIENT, attempt);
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

        private final Clock clock;
        private final Map<String, Attempts> attemptsByKey = new LinkedHashMap<>() {
            @Override
            protected boolean removeEldestEntry(Map.Entry<String, Attempts> eldest) {
                return size() > MAX_ENTRIES;
            }
        };

        Counter(Clock clock) {
            this.clock = clock;
        }

        <T> T guard(String key, int limit, Supplier<T> attempt) {
            // Counted in advance, so that parallel requests cannot get around the limit
            count(key, limit);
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

        int failures(String key) {
            return current(key, clock.instant()).count();
        }

        private synchronized void count(String key, int limit) {
            Instant now = clock.instant();
            Attempts attempts = current(key, now);
            if (attempts.count() >= limit) {
                throw new TooManyAttemptsException(Duration.between(now, attempts.end()));
            }
            attemptsByKey.put(key, new Attempts(attempts.count() + 1, attempts.end()));
        }

        private synchronized Attempts current(String key, Instant now) {
            Attempts attempts = attemptsByKey.get(key);
            return attempts != null && now.isBefore(attempts.end()) ? attempts : new Attempts(0, now.plus(PERIOD));
        }

        private synchronized void forgive(String key) {
            attemptsByKey.computeIfPresent(key,
                    (sameKey, attempts) -> new Attempts(attempts.count() - 1, attempts.end()));
        }
    }
}
