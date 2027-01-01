package de.krystianschmidt.cashtrack.account;

import static de.krystianschmidt.cashtrack.account.Browsers.PASSWORD;
import static de.krystianschmidt.cashtrack.account.Browsers.assertStep;
import static de.krystianschmidt.cashtrack.account.Browsers.code;
import static de.krystianschmidt.cashtrack.account.Browsers.login;
import static de.krystianschmidt.cashtrack.account.Browsers.newUsername;
import static de.krystianschmidt.cashtrack.account.Browsers.recover;
import static de.krystianschmidt.cashtrack.account.Browsers.registration;
import static de.krystianschmidt.cashtrack.account.Browsers.sendCode;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.InstanceOfAssertFactories.STRING;

import de.krystianschmidt.cashtrack.IntegrationTest;
import de.krystianschmidt.cashtrack.MovableClock;
import de.krystianschmidt.cashtrack.account.SessionResponse.Step;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.client.RestTestClient;
import org.springframework.test.web.servlet.client.RestTestClient.ResponseSpec;

@IntegrationTest
class SignInTest {

    @Autowired
    private Browsers browsers;
    @Autowired
    private Invitations invitations;
    @Autowired
    private MovableClock clock;
    @Autowired
    private JdbcClient jdbc;

    private final String username = newUsername();

    @Test
    void needsThePasswordAndACode() {
        RestTestClient browser = browsers.open();
        assertStep(browser, Step.PASSWORD);

        browsers.register(browser, username);
        SessionResponse setup = assertStep(browser, Step.TOTP_SETUP);
        assertThat(setup.setup().uri()).contains(username, setup.setup().key());
        assertNoAccess(browser);

        SessionResponse done = sendCode(browser, browsers.nextCode(username));
        assertThat(done.step()).isEqualTo(Step.DONE);
        assertThat(done.user()).isEqualTo(new SessionResponse.UserResponse(username, "Test User", false));
        assertThat(done.recoveryCode()).isNotBlank();
        assertThat(assertStep(browser, Step.DONE).recoveryCode()).isNull();
        browser.get().uri("/categories").exchange().expectStatus().isOk();

        browser.post().uri("/auth/logout").exchange().expectStatus().isNoContent();
        assertStep(browser, Step.PASSWORD);
        assertNoAccess(browser);

        login(browser, username, "wrong").expectStatus().isUnauthorized();
        assertStep(browser, Step.PASSWORD);
        login(browser, username.toUpperCase(), PASSWORD).expectStatus().isOk();
        assertThat(assertStep(browser, Step.TOTP).setup()).isNull();
        assertNoAccess(browser);

        code(browser, "000000").expectStatus().isUnauthorized();
        assertNoAccess(browser);
        assertThat(sendCode(browser, browsers.nextCode(username)).recoveryCode()).isNull();
        browser.get().uri("/categories").exchange().expectStatus().isOk();
    }

    @Test
    void acceptsNoCodeTwice() {
        RestTestClient browser = browsers.open();
        browsers.register(browser, username);
        String code = browsers.nextCode(username);
        sendCode(browser, code);

        RestTestClient other = browsers.open();
        login(other, username, PASSWORD).expectStatus().isOk();
        code(other, code).expectStatus().isUnauthorized();
    }

    @Test
    void locksTheSecondFactorAfterFiveWrongCodes() {
        RestTestClient browser = browsers.open();
        browsers.register(browser, username);
        for (int i = 0; i < 5; i++) {
            code(browser, "wrong").expectStatus().isUnauthorized();
        }

        code(browser, browsers.nextCode(username)).expectStatus().isEqualTo(HttpStatus.TOO_MANY_REQUESTS)
                .expectHeader().valueEquals(HttpHeaders.RETRY_AFTER, "31")
                .expectBody().jsonPath("$.detail").isEqualTo("Too many attempts. Try again in 1 min.");
        clock.advance(Duration.ofMinutes(1));
        sendCode(browser, browsers.nextCode(username));
    }

    @Test
    void recoveryCodeReplacesALostAuthenticator() {
        RestTestClient lostPhone = browsers.open();
        browsers.register(lostPhone, username);
        String recoveryCode = sendCode(lostPhone, browsers.nextCode(username)).recoveryCode();
        RestTestClient browser = browsers.open();
        login(browser, username, PASSWORD).expectStatus().isOk();

        recover(browser, "ABCD-EFGH-IJKL-MNOP").expectStatus().isUnauthorized();
        assertStep(browser, Step.TOTP);
        recover(browser, recoveryCode).expectStatus().isOk();
        SessionResponse setup = assertStep(browser, Step.TOTP_SETUP);
        assertNoAccess(browser);
        code(browser, browsers.nextCode(username)).expectStatus().isUnauthorized();

        String newRecoveryCode = sendCode(browser, browsers.nextCode(setup.setup())).recoveryCode();
        assertThat(newRecoveryCode).isNotBlank().isNotEqualTo(recoveryCode);
        browser.get().uri("/categories").exchange().expectStatus().isOk();
        assertStep(lostPhone, Step.PASSWORD);
        recover(browser, recoveryCode).expectStatus().isUnauthorized();
        recover(browser, newRecoveryCode).expectStatus().isOk();
    }

    /** A copy of the database must not be enough to create codes. */
    @Test
    void storesNoKeyAsItIs() {
        RestTestClient browser = browsers.open();
        browsers.register(browser, username);
        String key = assertStep(browser, Step.TOTP_SETUP).setup().key();
        recover(browser, sendCode(browser, browsers.nextCode(username)).recoveryCode()).expectStatus().isOk();
        String newKey = assertStep(browser, Step.TOTP_SETUP).setup().key();

        assertThat(List.of(key, newKey)).allSatisfy(stored -> assertThat(jdbc.sql("""
                select count(*)
                from (select totp_encrypted_key from users
                      union all
                      select attribute_bytes from spring_session_attributes) as stored (bytes)
                where position(:key in bytes) > 0
                """).param("key", Browsers.decode(stored)).query(Integer.class).single()).isZero());
    }

    @Test
    void recoveryCodeStillWorksWhenTheEncryptionKeyIsLost() {
        RestTestClient browser = browsers.open();
        browsers.register(browser, username);
        String recoveryCode = sendCode(browser, browsers.nextCode(username)).recoveryCode();
        jdbc.sql("update users set totp_encrypted_key = 'from another key' where username = ?").param(username).update();

        login(browser, username, PASSWORD).expectStatus().isOk();
        recover(browser, recoveryCode).expectStatus().isOk();
        SessionResponse setup = assertStep(browser, Step.TOTP_SETUP);
        sendCode(browser, browsers.nextCode(setup.setup()));
    }

    @Test
    void onlyTheRecoveryCodeRevealsTheKeyOfTheNewAuthenticator() {
        RestTestClient browser = browsers.open();
        browsers.register(browser, username);
        recover(browser, sendCode(browser, browsers.nextCode(username)).recoveryCode()).expectStatus().isOk();

        RestTestClient other = browsers.open();
        login(other, username, PASSWORD).expectStatus().isOk();

        assertThat(assertStep(other, Step.TOTP).setup()).isNull();
        sendCode(other, browsers.nextCode(username));
    }

    @Test
    void newAuthenticatorIsOnlyForTheUserOfTheRecoveryCode() {
        RestTestClient browser = browsers.open();
        browsers.register(browser, username);
        recover(browser, sendCode(browser, browsers.nextCode(username)).recoveryCode()).expectStatus().isOk();
        SessionResponse setup = assertStep(browser, Step.TOTP_SETUP);

        String otherUsername = newUsername();
        RestTestClient other = browsers.open();
        browsers.register(other, otherUsername);
        sendCode(other, browsers.nextCode(otherUsername));
        login(browser, otherUsername, PASSWORD).expectStatus().isOk();

        assertStep(browser, Step.TOTP);
        code(browser, browsers.nextCode(setup.setup())).expectStatus().isUnauthorized();
    }

    @Test
    void slowsDownGuessing() {
        RestTestClient attacker = browsers.open().mutate()
                .defaultHeader("X-Forwarded-For", "203.0.113.1").build();
        for (int i = 0; i < 10; i++) {
            login(attacker, username, "wrong").expectStatus().isUnauthorized();
        }

        login(attacker, username, "wrong").expectStatus().isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
        login(browsers.open(), username, "wrong").expectStatus().isUnauthorized();
    }

    @Test
    void slowsDownGuessingFromManyAddresses() {
        browsers.register(browsers.open(), username);
        RestTestClient attacker = browsers.open();
        for (int i = 0; i < 30; i++) {
            loginFrom("198.51.100." + i, attacker, "wrong").expectStatus().isUnauthorized();
        }

        for (int i = 0; i < 3; i++) {
            loginFrom("198.51.100.100", attacker, "wrong").expectStatus().isUnauthorized();
        }
        loginFrom("198.51.100.100", attacker, PASSWORD).expectStatus().isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
        loginFrom("198.51.100.200", browsers.open(), PASSWORD).expectStatus().isOk();
    }

    @Test
    void changesNeedTheCsrfToken() {
        RestTestClient browser = browsers.signedIn();

        browser.post().uri("/auth/logout").headers(headers -> headers.set("X-XSRF-TOKEN", "wrong"))
                .exchange().expectStatus().isForbidden();

        assertStep(browser, Step.DONE);
    }

    @Test
    void cookiesAreProtected() {
        List<String> cookies = browsers.open().post().uri("/auth/register")
                .header("X-Forwarded-Proto", "https")
                .body(registration(invitations.create(false).code(), username)).exchange()
                .expectStatus().isCreated()
                .returnResult().getResponseHeaders().get(HttpHeaders.SET_COOKIE);

        assertThat(cookies).allSatisfy(cookie -> assertThat(cookie).contains("Secure", "SameSite=Strict"));
        assertThat(cookies).filteredOn(cookie -> cookie.startsWith("SESSION=")).singleElement(STRING)
                .contains("HttpOnly", "Max-Age=2592000");
    }

    @Test
    void unreadableSessionCountsAsSignedOut() {
        RestTestClient browser = browsers.signedIn();
        jdbc.sql("update spring_session_attributes set attribute_bytes = 'from an older version'").update();

        assertStep(browser, Step.PASSWORD);
        assertNoAccess(browser);
    }

    @Test
    void otherCookiesCountAsSignedOut() {
        for (String cookie : List.of("AAAA", "no session", "a".repeat(5000))) {
            browsers.open().get().uri("/auth/session").cookie("SESSION", cookie).exchange()
                    .expectStatus().isOk()
                    .expectBody().jsonPath("$.step").isEqualTo("PASSWORD");
        }
    }

    @Test
    void acceptsOnlyJson() {
        for (MediaType type : List.of(MediaType.APPLICATION_FORM_URLENCODED, MediaType.MULTIPART_FORM_DATA)) {
            browsers.open().post().uri("/auth/login").header(HttpHeaders.CONTENT_TYPE, type.toString()).body("")
                    .exchange().expectStatus().isEqualTo(HttpStatus.UNSUPPORTED_MEDIA_TYPE);
        }
    }

    @Test
    void errorsRevealNothingAboutTheDatabase() {
        login(browsers.open(), "\0", PASSWORD).expectStatus().isBadRequest()
                .expectBody().jsonPath("$.detail").isEqualTo("This value cannot be stored.");
        login(browsers.open(), username, PASSWORD).expectStatus().isUnauthorized()
                .expectBody().jsonPath("$.detail").isEqualTo("Wrong username or password.");
    }

    private static void assertNoAccess(RestTestClient browser) {
        browser.get().uri("/categories").exchange().expectStatus().isUnauthorized();
    }

    private ResponseSpec loginFrom(String address, RestTestClient browser, String password) {
        return browser.post().uri("/auth/login").header("X-Forwarded-For", address)
                .body(Map.of("username", username, "password", password)).exchange();
    }
}
