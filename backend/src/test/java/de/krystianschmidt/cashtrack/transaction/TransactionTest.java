package de.krystianschmidt.cashtrack.transaction;

import static org.assertj.core.api.Assertions.assertThat;

import de.krystianschmidt.cashtrack.IntegrationTest;
import de.krystianschmidt.cashtrack.account.Browsers;
import de.krystianschmidt.cashtrack.category.CategoryResponse;
import de.krystianschmidt.cashtrack.transaction.TransactionController.TransactionRequest;
import de.krystianschmidt.cashtrack.transaction.TransactionController.TransactionResponse;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.client.RestTestClient;
import org.springframework.test.web.servlet.client.RestTestClient.ResponseSpec;

@IntegrationTest
class TransactionTest {

    @Autowired
    private Browsers browsers;
    private RestTestClient browser;
    private UUID food;

    @BeforeEach
    void signIn() {
        browser = browsers.signedIn();
        food = createCategory(browser);
    }

    @Test
    void canBeCreatedChangedAndDeleted() {
        TransactionResponse created = create("2026-12-31", "-12.34", "Pizza").expectStatus().isCreated()
                .expectBody(TransactionResponse.class).returnResult().getResponseBody();
        assertThat(created.category().name()).isEqualTo("Food");
        assertThat(created.date()).isEqualTo("2026-12-31");
        assertThat(created.amount()).isEqualByComparingTo("-12.34");
        assertThat(created.description()).isEqualTo("Pizza");

        browser.put().uri("/transactions/{id}", created.id()).body(request("2026-12-30", "20", "Refund"))
                .exchange().expectStatus().isOk();
        list("2026-12").jsonPath("$.length()").isEqualTo(1)
                .jsonPath("$[0].id").isEqualTo(created.id().toString())
                .jsonPath("$[0].category.icon").isEqualTo("pizza")
                .jsonPath("$[0].date").isEqualTo("2026-12-30")
                .jsonPath("$[0].amount").isEqualTo(20.0)
                .jsonPath("$[0].description").isEqualTo("Refund");

        browser.delete().uri("/transactions/{id}", created.id()).exchange().expectStatus().isNoContent();
        list("2026-12").json("[]");
    }

    @Test
    void areListedByMonthWithTheNewestFirst() {
        create("2026-11-30", "-1", "before").expectStatus().isCreated();
        create("2026-12-01", "-1", "first day").expectStatus().isCreated();
        create("2026-12-31", "-1", "last day").expectStatus().isCreated();
        create("2026-12-31", "-1", "last day, later").expectStatus().isCreated();
        create("2027-01-01", "-1", "after").expectStatus().isCreated();

        list("2026-12").jsonPath("$.length()").isEqualTo(3)
                .jsonPath("$[0].description").isEqualTo("last day, later")
                .jsonPath("$[1].description").isEqualTo("last day")
                .jsonPath("$[2].description").isEqualTo("first day");
    }

    @Test
    void areInvisibleToOtherUsers() {
        UUID id = create("2026-12-31", "-1", "").expectBody(TransactionResponse.class)
                .returnResult().getResponseBody().id();
        RestTestClient other = browsers.signedIn();
        UUID otherCategory = createCategory(other);

        other.get().uri("/transactions?month=2026-12").exchange().expectBody().json("[]");
        other.delete().uri("/transactions/{id}", id).exchange().expectStatus().isNotFound()
                .expectBody().jsonPath("$.detail").isEqualTo("This transaction does not exist any more.");
        other.put().uri("/transactions/{id}", id)
                .body(new TransactionRequest(otherCategory, LocalDate.EPOCH, BigDecimal.ONE, ""))
                .exchange().expectStatus().isNotFound();
        other.post().uri("/transactions").body(request("2026-12-31", "-1", "")).exchange()
                .expectStatus().isBadRequest()
                .expectBody().jsonPath("$.detail").isEqualTo("This category does not exist any more.");
    }

    @ParameterizedTest
    @ValueSource(strings = {"0", "0.00", "1.234", "12345678901"})
    void rejectsInvalidAmounts(String amount) {
        create("2026-12-31", amount, "").expectStatus().isBadRequest()
                .expectBody().jsonPath("$.detail").value(String.class, detail -> assertThat(detail).contains("amount"));
    }

    @ParameterizedTest
    @ValueSource(strings = {"", "2026-13", "+999999999-12"})
    void rejectsInvalidMonths(String month) {
        browser.get().uri("/transactions?month={month}", month).exchange().expectStatus().isBadRequest();
    }

    @Test
    void rejectsValuesThatTheDatabaseCannotStore() {
        create("+999999999-12-31", "1", "").expectStatus().isBadRequest();
        create("2026-12-31", "1", "\0").expectStatus().isBadRequest();
    }

    private static UUID createCategory(RestTestClient browser) {
        return browser.post().uri("/categories")
                .body(Map.of("name", "Food", "icon", "pizza", "color", "#ff0000")).exchange()
                .expectBody(CategoryResponse.class).returnResult().getResponseBody().id();
    }

    private ResponseSpec create(String date, String amount, String description) {
        return browser.post().uri("/transactions").body(request(date, amount, description)).exchange();
    }

    private TransactionRequest request(String date, String amount, String description) {
        return new TransactionRequest(food, LocalDate.parse(date), new BigDecimal(amount), description);
    }

    private RestTestClient.BodyContentSpec list(String month) {
        return browser.get().uri("/transactions?month={month}", month).exchange()
                .expectStatus().isOk().expectBody();
    }
}
