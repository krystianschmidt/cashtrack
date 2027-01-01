package de.krystianschmidt.cashtrack.account;

import java.util.Locale;
import java.util.UUID;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Embedded;
import org.springframework.data.relational.core.mapping.Table;

@Table("users")
record User(
        @Id UUID id,
        String username,
        String name,
        String password,
        boolean admin,
        @Embedded.Nullable(prefix = "totp_") SecondFactor secondFactor) {

    User withPassword(String newPassword) {
        return new User(id, username, name, newPassword, admin, secondFactor);
    }

    User withSecondFactor(SecondFactor newSecondFactor) {
        return new User(id, username, name, password, admin, newSecondFactor);
    }

    /** Usernames are lower case, because phones like to capitalize the first letter. */
    static String normalizeUsername(String username) {
        return username == null ? null : username.strip().toLowerCase(Locale.ROOT);
    }
}
