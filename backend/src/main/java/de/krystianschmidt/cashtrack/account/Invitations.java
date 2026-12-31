package de.krystianschmidt.cashtrack.account;

import java.time.Clock;
import java.time.Duration;
import java.time.OffsetDateTime;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Codes that allow one person each to register. */
@Component
class Invitations {

    record Invitation(String code, OffsetDateTime expiresAt) {
    }

    private static final Logger log = LoggerFactory.getLogger(Invitations.class);
    private static final Duration VALIDITY = Duration.ofDays(7);

    private final JdbcClient jdbc;
    private final UserRepository users;
    private final Clock clock;

    Invitations(JdbcClient jdbc, UserRepository users, Clock clock) {
        this.jdbc = jdbc;
        this.users = users;
        this.clock = clock;
    }

    /** Only someone with access to the server can read the log and become the first user. */
    @EventListener(ApplicationReadyEvent.class)
    void inviteFirstUser() {
        if (users.count() == 0) {
            jdbc.sql("delete from invitations").update();
            log.info("There are no users yet. Register the administrator with the invitation code {}",
                    create(true).code());
        }
    }

    Invitation create(boolean admin) {
        Invitation invitation = new Invitation(
                SecretCode.create(), OffsetDateTime.now(clock).plus(VALIDITY).truncatedTo(ChronoUnit.SECONDS));
        jdbc.sql("insert into invitations (code, admin, expires_at) values (:code, :admin, :expiresAt)")
                .param("code", SecretCode.hash(invitation.code()))
                .param("admin", admin)
                .param("expiresAt", invitation.expiresAt())
                .update();
        return invitation;
    }

    /** Uses up an invitation. The result tells whether the new user is an administrator. */
    Optional<Boolean> redeem(String code) {
        return jdbc.sql("delete from invitations where code = :code and expires_at > :now returning admin")
                .param("code", SecretCode.hash(code))
                .param("now", OffsetDateTime.now(clock))
                .query(Boolean.class)
                .optional();
    }
}
