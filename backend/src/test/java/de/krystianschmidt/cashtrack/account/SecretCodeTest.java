package de.krystianschmidt.cashtrack.account;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class SecretCodeTest {

    @Test
    void isRandomAndEasyToRead() {
        String code = SecretCode.create();

        assertThat(code).matches("[A-Z2-7]{4}(-[A-Z2-7]{4}){3}").isNotEqualTo(SecretCode.create());
    }

    @Test
    void canBeTypedInWithoutDashesAndInLowerCase() {
        assertThat(SecretCode.hash("abcdefgh ijklmnop"))
                .isEqualTo(SecretCode.hash("ABCD-EFGH-IJKL-MNOP"))
                .isNotEqualTo(SecretCode.hash("ABCD-EFGH-IJKL-MNOQ"));
    }
}
