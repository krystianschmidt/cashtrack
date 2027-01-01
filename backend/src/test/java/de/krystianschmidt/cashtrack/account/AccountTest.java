package de.krystianschmidt.cashtrack.account;

import static de.krystianschmidt.cashtrack.account.Browsers.PASSWORD;
import static de.krystianschmidt.cashtrack.account.Browsers.assertStep;
import static de.krystianschmidt.cashtrack.account.Browsers.code;
import static de.krystianschmidt.cashtrack.account.Browsers.login;
import static de.krystianschmidt.cashtrack.account.Browsers.newUsername;
import static de.krystianschmidt.cashtrack.account.Browsers.recover;
import static de.krystianschmidt.cashtrack.account.Browsers.sendCode;

import de.krystianschmidt.cashtrack.IntegrationTest;
import de.krystianschmidt.cashtrack.account.AccountController.PasswordRequest;
import de.krystianschmidt.cashtrack.account.AccountController.RecoveryCodeRequest;
import de.krystianschmidt.cashtrack.account.AccountController.RecoveryCodeResponse;
import de.krystianschmidt.cashtrack.account.SessionResponse.Step;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.servlet.client.EntityExchangeResult;
import org.springframework.test.web.servlet.client.RestTestClient;
import org.springframework.test.web.servlet.client.RestTestClient.ResponseSpec;

@IntegrationTest
class AccountTest {

    private static final String NEW_PASSWORD = "incorrect horse battery";

    @Autowired
    private Browsers browsers;

    private final String username = newUsername();
    private RestTestClient browser;
    private String sessionId;
    private String recoveryCode;

    @BeforeEach
    void signIn() {
        browser = browsers.open();
        browsers.register(browser, username);
        EntityExchangeResult<SessionResponse> result = code(browser, browsers.nextCode(username))
                .expectBody(SessionResponse.class).returnResult();
        sessionId = result.getResponseCookies().getFirst("SESSION").getValue();
        recoveryCode = result.getResponseBody().recoveryCode();
    }

    @Test
    void changesThePasswordAndSignsOutTheOtherDevices() {
        RestTestClient other = signInAgain();

        changePassword(browser, "wrong", NEW_PASSWORD).expectStatus().isBadRequest()
                .expectBody().jsonPath("$.detail").isEqualTo("This password is wrong.");
        assertStep(other, Step.DONE);
        changePassword(browser, PASSWORD, NEW_PASSWORD).expectStatus().isNoContent();

        assertStep(browser, Step.DONE);
        assertStep(other, Step.PASSWORD);
        login(other, username, PASSWORD).expectStatus().isUnauthorized();
        login(other, username, NEW_PASSWORD).expectStatus().isOk();
    }

    @Test
    void acceptsOnlyNewPasswordsWithTheRightLength() {
        for (String password : List.of("too short", "ü".repeat(37))) {
            changePassword(browser, PASSWORD, password).expectStatus().isBadRequest();
        }
        changePassword(browser, PASSWORD, "ü".repeat(36)).expectStatus().isNoContent();
    }

    @Test
    void replacesTheRecoveryCode() {
        replaceRecoveryCode(browser, "wrong").expectStatus().isBadRequest();
        String newRecoveryCode = replaceRecoveryCode(browser, PASSWORD).expectStatus().isOk()
                .expectBody(RecoveryCodeResponse.class).returnResult().getResponseBody().recoveryCode();

        RestTestClient other = browsers.open();
        login(other, username, PASSWORD).expectStatus().isOk();
        recover(other, recoveryCode).expectStatus().isUnauthorized();
        recover(other, newRecoveryCode).expectStatus().isOk();
    }

    @Test
    void signsOutAllOtherDevices() {
        RestTestClient other = signInAgain();

        endOtherSessions(browser).expectStatus().isNoContent();

        assertStep(browser, Step.DONE);
        assertStep(other, Step.PASSWORD);
    }

    @Test
    void aCopyOfTheCookieIsSignedOutAsWell() {
        RestTestClient thief = browsers.open().mutate().defaultCookie("SESSION", sessionId).build();
        assertStep(thief, Step.DONE);

        endOtherSessions(browser).expectStatus().isNoContent();

        assertStep(browser, Step.DONE);
        assertStep(thief, Step.PASSWORD);
    }

    @Test
    void slowsDownGuessingThePassword() {
        for (int i = 0; i < 5; i++) {
            changePassword(browser, "wrong", NEW_PASSWORD).expectStatus().isBadRequest();
            replaceRecoveryCode(browser, "wrong").expectStatus().isBadRequest();
        }

        changePassword(browser, PASSWORD, NEW_PASSWORD).expectStatus().isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
        replaceRecoveryCode(browser, PASSWORD).expectStatus().isEqualTo(HttpStatus.TOO_MANY_REQUESTS);
        signInAgain();
    }

    @Test
    void needsBothFactors() {
        RestTestClient other = browsers.open();
        login(other, username, PASSWORD).expectStatus().isOk();

        changePassword(other, PASSWORD, NEW_PASSWORD).expectStatus().isUnauthorized();
        replaceRecoveryCode(other, PASSWORD).expectStatus().isUnauthorized();
        endOtherSessions(other).expectStatus().isUnauthorized();
        assertStep(browser, Step.DONE);
    }

    private RestTestClient signInAgain() {
        RestTestClient other = browsers.open();
        login(other, username, PASSWORD).expectStatus().isOk();
        sendCode(other, browsers.nextCode(username));
        return other;
    }

    private static ResponseSpec changePassword(RestTestClient browser, String currentPassword, String newPassword) {
        return browser.put().uri("/account/password").body(new PasswordRequest(currentPassword, newPassword))
                .exchange();
    }

    private static ResponseSpec replaceRecoveryCode(RestTestClient browser, String password) {
        return browser.post().uri("/account/recovery-code").body(new RecoveryCodeRequest(password)).exchange();
    }

    private static ResponseSpec endOtherSessions(RestTestClient browser) {
        return browser.delete().uri("/account/other-sessions").exchange();
    }
}
