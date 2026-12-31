package de.krystianschmidt.cashtrack.account;

import java.time.Duration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

class TooManyAttemptsException extends ResponseStatusException {

    private final long seconds;

    TooManyAttemptsException(Duration wait) {
        long seconds = wait.toSeconds() + 1;
        super(HttpStatus.TOO_MANY_REQUESTS,
                "Too many attempts. Try again in %d min.".formatted(Math.ceilDiv(seconds, 60)));
        this.seconds = seconds;
    }

    @Override
    public HttpHeaders getHeaders() {
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.RETRY_AFTER, String.valueOf(seconds));
        return headers;
    }
}
