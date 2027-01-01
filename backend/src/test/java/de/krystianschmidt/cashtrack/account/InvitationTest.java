package de.krystianschmidt.cashtrack.account;

import static de.krystianschmidt.cashtrack.account.Browsers.newUsername;
import static de.krystianschmidt.cashtrack.account.Browsers.registration;
import static org.assertj.core.api.Assertions.assertThat;

import de.krystianschmidt.cashtrack.IntegrationTest;
import de.krystianschmidt.cashtrack.MovableClock;
import de.krystianschmidt.cashtrack.account.Invitations.Invitation;
import java.time.Duration;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.system.CapturedOutput;
import org.springframework.boot.test.system.OutputCaptureExtension;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.test.web.servlet.client.RestTestClient;
import org.springframework.test.web.servlet.client.RestTestClient.ResponseSpec;

@IntegrationTest
@ExtendWith(OutputCaptureExtension.class)
class InvitationTest {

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
    void theLogInvitesTheFirstUserWhoCanInviteOthers(CapturedOutput log) {
        jdbc.sql("delete from users").update();
        Invitation unused = invitations.create(true);
        invitations.inviteFirstUser();
        String code = codesIn(log).getLast();
        register(unused.code(), username).expectStatus().isUnauthorized();

        RestTestClient admin = browsers.open();
        admin.post().uri("/auth/register").body(registration(code, username)).exchange().expectStatus().isCreated();
        admin.post().uri("/invitations").exchange().expectStatus().isUnauthorized();
        admin.post().uri("/auth/totp").body(Map.of("code", browsers.nextCode(username))).exchange()
                .expectBody().jsonPath("$.user.admin").isEqualTo(true);
        Invitation invitation = admin.post().uri("/invitations").exchange()
                .expectStatus().isCreated()
                .expectBody(Invitation.class).returnResult().getResponseBody();
        register(invitation.code(), newUsername()).expectStatus().isCreated();
    }

    @Test
    void theLogInvitesNobodyWhenThereAreUsers(CapturedOutput log) {
        browsers.signedIn();
        List<String> codes = codesIn(log);

        invitations.inviteFirstUser();

        assertThat(codesIn(log)).isEqualTo(codes);
    }

    @Test
    void onlyTheAdministratorCanInvite() {
        browsers.signedIn().post().uri("/invitations").exchange().expectStatus().isForbidden();
    }

    @Test
    void worksOnce() {
        String code = invitations.create(false).code();

        register(code, username).expectStatus().isCreated();
        register(code, newUsername()).expectStatus().isUnauthorized();
    }

    @Test
    void expiresAfterAWeek() {
        String code = invitations.create(false).code();
        clock.advance(Duration.ofDays(7));

        register(code, username).expectStatus().isUnauthorized();
    }

    @Test
    void staysValidWhenTheUsernameIsTaken() {
        register(invitations.create(false).code(), username).expectStatus().isCreated();
        String code = invitations.create(false).code();

        register(code, username).expectStatus().isEqualTo(HttpStatus.CONFLICT)
                .expectBody().jsonPath("$.detail").isEqualTo("This name is already taken.");
        register(code, newUsername()).expectStatus().isCreated();
    }

    @ParameterizedTest
    @CsvSource({
            "username, two words",
            "username, a-name-with-21-letters",
            "name, ''",
            "password, elevenchars"
    })
    void rejectsInvalidData(String field, String value) {
        registerWith(field, value).expectStatus().isBadRequest()
                .expectBody().jsonPath("$.detail").value(String.class, detail -> assertThat(detail).startsWith(field));
    }

    @Test
    void rejectsVeryLongUsernames() {
        registerWith("username", "a" + ".a".repeat(50_000)).expectStatus().isBadRequest()
                .expectBody().jsonPath("$.detail").value(String.class, detail -> assertThat(detail)
                        .startsWith("username").hasSizeLessThan(200));
    }

    @Test
    void rejectsPasswordsThatBcryptWouldCut() {
        registerWith("password", "ü".repeat(37)).expectStatus().isBadRequest()
                .expectBody().jsonPath("$.detail")
                .value(String.class, detail -> assertThat(detail).startsWith("The password is too long."));
    }

    private static List<String> codesIn(CapturedOutput log) {
        return Pattern.compile("invitation code (\\S+)").matcher(log).results().map(match -> match.group(1)).toList();
    }

    private ResponseSpec registerWith(String field, String value) {
        Map<String, String> registration = new HashMap<>(registration(invitations.create(false).code(), username));
        registration.put(field, value);
        return browsers.open().post().uri("/auth/register").body(registration).exchange();
    }

    private ResponseSpec register(String code, String username) {
        return browsers.open().post().uri("/auth/register").body(registration(code, username)).exchange();
    }
}
