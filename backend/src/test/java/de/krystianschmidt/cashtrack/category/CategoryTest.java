package de.krystianschmidt.cashtrack.category;

import static org.assertj.core.api.Assertions.assertThat;

import de.krystianschmidt.cashtrack.IntegrationTest;
import de.krystianschmidt.cashtrack.account.Browsers;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.servlet.client.RestTestClient;

@IntegrationTest
class CategoryTest {

    private static final Map<String, Object> FOOD =
            Map.of("name", "Food", "icon", "fast-food-outline", "color", "#1a2b3c", "budget", 200);

    @Autowired
    private Browsers browsers;
    private RestTestClient browser;

    @BeforeEach
    void signIn() {
        browser = browsers.signedIn();
    }

    @Test
    void canBeCreatedChangedAndDeleted() {
        UUID id = create(browser, FOOD).id();
        create(browser, Map.of("name", "Car", "icon", "car", "color", "#ffffff"));
        browser.get().uri("/categories").exchange().expectStatus().isOk()
                .expectBody()
                .jsonPath("$.length()").isEqualTo(2)
                .jsonPath("$[0].name").isEqualTo("Car")
                .jsonPath("$[0].budget").isEmpty()
                .jsonPath("$[1].id").isEqualTo(id.toString())
                .jsonPath("$[1].name").isEqualTo("Food")
                .jsonPath("$[1].icon").isEqualTo("fast-food-outline")
                .jsonPath("$[1].color").isEqualTo("#1a2b3c")
                .jsonPath("$[1].budget").isEqualTo(200.0);

        browser.put().uri("/categories/{id}", id)
                .body(Map.of("name", "Groceries", "icon", "cart", "color", "#000000", "budget", 250.5))
                .exchange().expectStatus().isOk()
                .expectBody().jsonPath("$.name").isEqualTo("Groceries").jsonPath("$.budget").isEqualTo(250.5);

        browser.delete().uri("/categories/{id}", id).exchange().expectStatus().isNoContent();
        browser.get().uri("/categories").exchange().expectBody().jsonPath("$.length()").isEqualTo(1);
    }

    @Test
    void areSortedAsInADictionary() {
        for (String name : List.of("Zoo", "eBay", "Ärzte", "apple")) {
            create(browser, Map.of("name", name, "icon", "cart", "color", "#000000"));
        }

        browser.get().uri("/categories").exchange().expectBody()
                .jsonPath("$[*].name").isEqualTo(List.of("apple", "Ärzte", "eBay", "Zoo"));
        browser.get().uri("/reports/2026-12").exchange().expectBody()
                .jsonPath("$.categories[*].category.name").isEqualTo(List.of("apple", "Ärzte", "eBay", "Zoo"));
    }

    @Test
    void cannotBeDeletedWhileItIsInUse() {
        UUID id = create(browser, FOOD).id();
        browser.post().uri("/transactions")
                .body(Map.of("categoryId", id, "date", "2026-12-31", "amount", -5, "description", ""))
                .exchangeSuccessfully();

        browser.delete().uri("/categories/{id}", id).exchange()
                .expectStatus().isEqualTo(HttpStatus.CONFLICT)
                .expectBody().jsonPath("$.detail").isEqualTo("This category still has transactions.");
    }

    @Test
    void hasAUniqueNameForEachUser() {
        create(browser, FOOD);

        browser.post().uri("/categories").body(Map.of("name", "FOOD", "icon", "pizza", "color", "#000000")).exchange()
                .expectStatus().isEqualTo(HttpStatus.CONFLICT)
                .expectBody().jsonPath("$.detail").isEqualTo("This name is already taken.");
        create(browsers.signedIn(), FOOD);
    }

    @Test
    void isInvisibleToOtherUsers() {
        UUID id = create(browser, FOOD).id();
        RestTestClient other = browsers.signedIn();

        other.get().uri("/categories").exchange().expectBody().json("[]");
        other.put().uri("/categories/{id}", id).body(FOOD).exchange().expectStatus().isNotFound();
        other.delete().uri("/categories/{id}", id).exchange().expectStatus().isNotFound()
                .expectBody().jsonPath("$.detail").isEqualTo("This category does not exist any more.");
        browser.get().uri("/categories").exchange().expectBody().jsonPath("$[0].name").isEqualTo("Food");
    }

    @ParameterizedTest
    @CsvSource({"name, ' '", "icon, <svg>", "color, red", "budget, 0", "budget, 1.234"})
    void rejectsInvalidData(String field, String value) {
        Map<String, Object> category = new HashMap<>(FOOD);
        category.put(field, value);

        browser.post().uri("/categories").body(category).exchange()
                .expectStatus().isBadRequest()
                .expectBody().jsonPath("$.detail").value(String.class, detail -> assertThat(detail).startsWith(field));
    }

    private static CategoryResponse create(RestTestClient browser, Map<String, Object> category) {
        return browser.post().uri("/categories").body(category).exchange()
                .expectStatus().isCreated()
                .expectBody(CategoryResponse.class).returnResult().getResponseBody();
    }
}
