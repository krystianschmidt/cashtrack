package de.krystianschmidt.cashtrack.transaction;

import static org.assertj.core.api.Assertions.assertThat;

import de.krystianschmidt.cashtrack.IntegrationTest;
import de.krystianschmidt.cashtrack.account.Browsers;
import de.krystianschmidt.cashtrack.category.CategoryResponse;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.client.RestTestClient;

@IntegrationTest
class ExportTest {

    @Autowired
    private Browsers browsers;
    private RestTestClient browser;
    private UUID category;

    @BeforeEach
    void signIn() {
        browser = browsers.signedIn();
        category = browser.post().uri("/categories")
                .body(Map.of("name", "Café", "icon", "cafe", "color", "#ff0000")).exchange()
                .expectBody(CategoryResponse.class).returnResult().getResponseBody().id();
    }

    @Test
    void containsAllTransactionsInTheirOrder() {
        create("2026-12-31", "20", "");
        create("2025-01-01", "-1234.5", "Cake, tea and \"coffee\"");

        assertThat(export(browser, "en")).isEqualTo("""
                \uFEFFDate,Category,Amount,Description\r
                2025-01-01,"Café",-1234.50,"Cake, tea and ""coffee""\"\r
                2026-12-31,"Café",20.00,""\r
                """);
    }

    @Test
    void hasTheFormatOfTheLanguage() {
        create("2026-12-31", "-12.34", "Kuchen; groß");

        assertThat(export(browser, "de")).isEqualTo("""
                \uFEFFDatum;Kategorie;Betrag;Beschreibung\r
                2026-12-31;"Café";-12,34;"Kuchen; groß"\r
                """);
    }

    @ParameterizedTest
    @ValueSource(strings = {"=1+1", "+1", "-1", "@SUM(A1)"})
    void containsNoFormulas(String description) {
        create("2026-12-31", "-1", description);

        assertThat(export(browser, "en")).contains(",-1.00,\"'" + description + "\"");
    }

    @Test
    void containsNothingOfOtherUsers() {
        create("2026-12-31", "-1", "secret");

        assertThat(export(browsers.signedIn(), "en")).isEqualTo("\uFEFFDate,Category,Amount,Description\r\n");
    }

    private void create(String date, String amount, String description) {
        browser.post().uri("/transactions")
                .body(Map.of("categoryId", category, "date", date, "amount", amount, "description", description))
                .exchange().expectStatus().isCreated();
    }

    private static String export(RestTestClient browser, String language) {
        return browser.get().uri("/transactions/export").header(HttpHeaders.ACCEPT_LANGUAGE, language).exchange()
                .expectStatus().isOk()
                .expectHeader().contentType(MediaType.valueOf("text/csv;charset=UTF-8"))
                .expectBody(String.class).returnResult().getResponseBody();
    }
}
