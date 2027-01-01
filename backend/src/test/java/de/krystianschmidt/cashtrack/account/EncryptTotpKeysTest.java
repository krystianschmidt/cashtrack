package de.krystianschmidt.cashtrack.account;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import de.krystianschmidt.cashtrack.IntegrationTest;
import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.configuration.FluentConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.encrypt.BytesEncryptor;

@IntegrationTest
class EncryptTotpKeysTest {

    @Autowired
    private Flyway flyway;
    @Autowired
    private BytesEncryptor encryptor;
    @Autowired
    private JdbcClient jdbc;

    @Test
    void encryptsTheKeysOfExistingUsers() {
        byte[] key = Totp.newKey();
        FluentConfiguration migrations = Flyway.configure().configuration(flyway.getConfiguration())
                .defaultSchema("before_encryption");
        migrations.target("2").load().migrate();
        jdbc.sql("""
                insert into before_encryption.users
                    (username, name, password, admin, totp_key, totp_confirmed, totp_last_step, totp_failures)
                values ('jane', 'Jane', '', true, :key, true, 1, 0)
                """).param("key", key).update();

        migrations.target("3").load().migrate();

        byte[] encryptedKey = jdbc.sql("select totp_encrypted_key from before_encryption.users")
                .query(byte[].class).single();
        assertThat(encryptor.decrypt(encryptedKey)).isEqualTo(key);
    }

    @Test
    void refusesShortEncryptionKeys() {
        assertThatIllegalArgumentException().isThrownBy(() -> new SecurityConfig().encryptor("x".repeat(31)));
    }
}
