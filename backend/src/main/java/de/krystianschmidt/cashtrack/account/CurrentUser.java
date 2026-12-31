package de.krystianschmidt.cashtrack.account;

import java.io.Serializable;
import java.util.UUID;
import org.springframework.security.core.AuthenticatedPrincipal;

/** The user of a session. Controllers get it as a parameter with {@code @AuthenticationPrincipal}. */
public record CurrentUser(UUID id) implements AuthenticatedPrincipal, Serializable {

    @Override
    public String getName() {
        return id.toString();
    }
}
