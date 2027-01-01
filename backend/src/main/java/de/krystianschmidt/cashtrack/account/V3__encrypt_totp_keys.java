package de.krystianschmidt.cashtrack.account;

import java.sql.ResultSet;
import org.flywaydb.core.api.migration.BaseJavaMigration;
import org.flywaydb.core.api.migration.Context;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.SingleConnectionDataSource;
import org.springframework.security.crypto.encrypt.BytesEncryptor;
import org.springframework.stereotype.Component;

/** Comes after the SQL scripts in db/migration, which cannot encrypt anything. */
@Component
class V3__encrypt_totp_keys extends BaseJavaMigration {

    private final BytesEncryptor encryptor;

    V3__encrypt_totp_keys(BytesEncryptor encryptor) {
        this.encryptor = encryptor;
    }

    @Override
    public void migrate(Context context) {
        JdbcTemplate jdbc = new JdbcTemplate(new SingleConnectionDataSource(context.getConnection(), true));
        jdbc.query("select id, totp_key from users", (ResultSet user) -> {
            jdbc.update("update users set totp_key = ? where id = ?",
                    encryptor.encrypt(user.getBytes("totp_key")), user.getObject("id"));
        });
        jdbc.execute("alter table users rename column totp_key to totp_encrypted_key");
    }
}
