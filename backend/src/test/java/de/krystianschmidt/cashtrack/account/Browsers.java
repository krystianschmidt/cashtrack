package de.krystianschmidt.cashtrack.account;

import static org.assertj.core.api.Assertions.assertThat;

import de.krystianschmidt.cashtrack.MovableClock;
import de.krystianschmidt.cashtrack.account.SessionResponse.Step;
import java.net.CookieManager;
import java.net.HttpCookie;
import java.net.http.HttpClient;
import java.nio.ByteBuffer;
import java.time.Duration;
import java.util.Map;
import java.util.UUID;
import org.springframework.boot.test.context.TestComponent;
import org.springframework.core.env.Environment;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.security.crypto.encrypt.BytesEncryptor;
import org.springframework.test.web.servlet.client.RestTestClient;
import org.springframework.test.web.servlet.client.RestTestClient.ResponseSpec;

/** Provides clients that behave like the app in a browser: they keep cookies and send the CSRF token back. */
@TestComponent
public class Browsers {

    static final String PASSWORD = "correct horse battery";

    private final Environment environment;
    private final Invitations invitations;
    private final UserRepository users;
    private final BytesEncryptor encryptor;
    private final MovableClock clock;

    Browsers(Environment environment, Invitations invitations, UserRepository users, BytesEncryptor encryptor,
            MovableClock clock) {
        this.environment = environment;
        this.invitations = invitations;
        this.users = users;
        this.encryptor = encryptor;
        this.clock = clock;
    }

    /** A browser that has just loaded the app. */
    public RestTestClient open() {
        CookieManager cookies = new CookieManager();
        HttpClient httpClient = HttpClient.newBuilder().cookieHandler(cookies).build();
        RestTestClient browser = RestTestClient.bindToServer(new JdkClientHttpRequestFactory(httpClient))
                .baseUrl("http://localhost:" + environment.getRequiredProperty("local.server.port") + "/api")
                .requestInterceptor((request, body, execution) -> {
                    cookies.getCookieStore().getCookies().stream()
                            .filter(cookie -> cookie.getName().equals("XSRF-TOKEN"))
                            .map(HttpCookie::getValue)
                            .forEach(token -> request.getHeaders().add("X-XSRF-TOKEN", token));
                    return execution.execute(request, body);
                })
                .build();
        browser.get().uri("/auth/session").exchangeSuccessfully();
        return browser;
    }

    /** The browser of a new user. */
    public RestTestClient signedIn() {
        String username = newUsername();
        RestTestClient browser = open();
        register(browser, username);
        browser.post().uri("/auth/totp").body(Map.of("code", nextCode(username))).exchangeSuccessfully();
        return browser;
    }

    void register(RestTestClient browser, String username) {
        browser.post().uri("/auth/register").body(registration(invitations.create(false).code(), username))
                .exchangeSuccessfully();
    }

    static SessionResponse assertStep(RestTestClient browser, Step step) {
        SessionResponse session = browser.get().uri("/auth/session").exchange()
                .expectStatus().isOk()
                .expectBody(SessionResponse.class).returnResult().getResponseBody();
        assertThat(session.step()).isEqualTo(step);
        return session;
    }

    static ResponseSpec login(RestTestClient browser, String username, String password) {
        return browser.post().uri("/auth/login").body(Map.of("username", username, "password", password)).exchange();
    }

    static ResponseSpec code(RestTestClient browser, String code) {
        return browser.post().uri("/auth/totp").body(Map.of("code", code)).exchange();
    }

    static SessionResponse sendCode(RestTestClient browser, String code) {
        return code(browser, code).expectStatus().isOk()
                .expectBody(SessionResponse.class).returnResult().getResponseBody();
    }

    static ResponseSpec recover(RestTestClient browser, String code) {
        return browser.post().uri("/auth/recovery").body(Map.of("code", code)).exchange();
    }

    static Map<String, String> registration(String invitation, String username) {
        return Map.of("invitation", invitation, "username", username, "name", "Test User", "password", PASSWORD);
    }

    static String newUsername() {
        return "user-" + UUID.randomUUID().toString().substring(0, 8);
    }

    /** Waits for the next code of the authenticator app, because each one works only once. */
    String nextCode(String username) {
        SecondFactor secondFactor = users.findByUsername(username).orElseThrow().secondFactor();
        return nextCode(encryptor.decrypt(secondFactor.encryptedKey()));
    }

    /** The same for an app that has just got its key. */
    String nextCode(SessionResponse.Setup setup) {
        return nextCode(decode(setup.key()));
    }

    private String nextCode(byte[] key) {
        clock.advance(Duration.ofSeconds(30));
        return Totp.code(key, Totp.stepAt(clock.instant()));
    }

    static byte[] decode(String base32) {
        ByteBuffer data = ByteBuffer.allocate(base32.length() * 5 / 8);
        int buffer = 0;
        int bits = 0;
        for (char character : base32.toCharArray()) {
            buffer = (buffer << 5) | "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567".indexOf(character);
            bits += 5;
            if (bits >= 8) {
                bits -= 8;
                data.put((byte) (buffer >> bits));
            }
        }
        return data.array();
    }
}
