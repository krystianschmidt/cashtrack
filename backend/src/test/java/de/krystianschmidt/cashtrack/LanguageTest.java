package de.krystianschmidt.cashtrack;

import static org.assertj.core.api.Assertions.assertThat;

import de.krystianschmidt.cashtrack.account.Browsers;
import java.io.IOException;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.support.PropertiesLoaderUtils;
import org.springframework.http.HttpHeaders;
import org.springframework.test.web.servlet.client.RestTestClient;

@IntegrationTest
class LanguageTest {

    @Autowired
    private Browsers browsers;

    @ParameterizedTest
    @CsvSource(delimiter = '|', value = {
            "de                | Diese Kategorie gibt es nicht mehr.",
            "de-AT,de;q=0.9,en | Diese Kategorie gibt es nicht mehr.",
            "fr,de;q=0.9       | Diese Kategorie gibt es nicht mehr.",
            "en-GB,de          | This category does not exist any more.",
            "fr                | This category does not exist any more."
    })
    void theBrowserDecides(String languages, String expected) {
        browsers.signedIn().delete().uri("/categories/{id}", UUID.randomUUID())
                .header(HttpHeaders.ACCEPT_LANGUAGE, languages).exchange()
                .expectBody().jsonPath("$.detail").isEqualTo(expected);
    }

    @Test
    void everyKindOfErrorIsTranslated() {
        RestTestClient browser = browsers.signedIn();
        Map<String, String> category = Map.of("name", "Food", "icon", "pizza", "color", "#000000");
        createInGerman(browser, category).expectStatus().isCreated();

        createInGerman(browser, category)
                .expectBody().jsonPath("$.detail").isEqualTo("Dieser Name ist schon vergeben.");
        createInGerman(browser, Map.of("name", " ", "icon", "pizza", "color", "#000000"))
                .expectBody().jsonPath("$.detail").isEqualTo("name darf nicht leer sein");
    }

    @Test
    void noTranslationIsMissing() throws IOException {
        assertThat(messages("messages_de.properties")).hasSameSizeAs(messages("messages.properties"))
                .containsOnlyKeys(messages("messages.properties").keySet());
    }

    private static RestTestClient.ResponseSpec createInGerman(RestTestClient browser, Map<String, String> category) {
        return browser.post().uri("/categories").header(HttpHeaders.ACCEPT_LANGUAGE, "de").body(category).exchange();
    }

    private static Map<Object, Object> messages(String file) throws IOException {
        return PropertiesLoaderUtils.loadProperties(new ClassPathResource(file));
    }
}
