package de.krystianschmidt.cashtrack.account;

import static org.assertj.core.api.Assertions.assertThat;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class TotpTest {

    private static final byte[] KEY = "12345678901234567890".getBytes(StandardCharsets.US_ASCII);

    /** The test vectors of RFC 6238, shortened to six digits. */
    @ParameterizedTest
    @CsvSource({
            "59, 287082",
            "1111111109, 081804",
            "1111111111, 050471",
            "1234567890, 005924",
            "2000000000, 279037",
            "20000000000, 353130"
    })
    void createsTheCodesOfTheStandard(long time, String code) {
        assertThat(Totp.code(KEY, Totp.stepAt(Instant.ofEpochSecond(time)))).isEqualTo(code);
    }

    @Test
    void describesTheKeyForAuthenticatorApps() {
        assertThat(Totp.uri(KEY, "anna")).isEqualTo(
                "otpauth://totp/cashtrack:anna?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&issuer=cashtrack");
    }

    /** The test vectors of RFC 4648 without padding. */
    @ParameterizedTest
    @CsvSource({"f, MY", "fo, MZXQ", "foo, MZXW6", "foob, MZXW6YQ", "fooba, MZXW6YTB", "foobar, MZXW6YTBOI"})
    void encodesInBase32(String data, String encoded) {
        assertThat(Base32.encode(data.getBytes(StandardCharsets.US_ASCII))).isEqualTo(encoded);
    }
}
