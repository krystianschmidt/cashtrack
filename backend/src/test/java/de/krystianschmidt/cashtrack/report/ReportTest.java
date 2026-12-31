package de.krystianschmidt.cashtrack.report;

import de.krystianschmidt.cashtrack.IntegrationTest;
import de.krystianschmidt.cashtrack.account.Browsers;
import de.krystianschmidt.cashtrack.category.CategoryResponse;
import java.math.BigDecimal;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.client.RestTestClient;

@IntegrationTest
class ReportTest {

    @Autowired
    private Browsers browsers;
    private RestTestClient browser;

    @BeforeEach
    void signIn() {
        browser = browsers.signedIn();
    }

    @Test
    void sumsUpAMonth() {
        UUID food = createCategory("Food", 100);
        UUID salary = createCategory("Salary", null);
        create(food, "2026-12-01", -80.5);
        create(food, "2026-12-31", -30);
        create(food, "2026-12-31", 5);
        create(salary, "2026-12-15", 2500);

        report("2026-12")
                .jsonPath("$.income").isEqualTo(2505.0)
                .jsonPath("$.expenses").isEqualTo(110.5)
                .jsonPath("$.balance").isEqualTo(2394.5)
                .jsonPath("$.categories[0].category.id").isEqualTo(food.toString())
                .jsonPath("$.categories[0].category.budget").isEqualTo(100.0)
                .jsonPath("$.categories[0].income").isEqualTo(5.0)
                .jsonPath("$.categories[0].expenses").isEqualTo(110.5)
                .jsonPath("$.categories[0].budgetExceeded").isEqualTo(true)
                .jsonPath("$.categories[1].category.name").isEqualTo("Salary")
                .jsonPath("$.categories[1].income").isEqualTo(2500.0)
                .jsonPath("$.categories[1].expenses").isEqualTo(0)
                .jsonPath("$.categories[1].budgetExceeded").isEqualTo(false);
    }

    @Test
    void startsEveryBudgetAgainEachMonth() {
        UUID food = createCategory("Food", 100);
        create(food, "2026-11-30", -100.01);
        create(food, "2026-12-01", -100);

        report("2026-11").jsonPath("$.categories[0].budgetExceeded").isEqualTo(true);
        report("2026-12").jsonPath("$.categories[0].budgetExceeded").isEqualTo(false)
                .jsonPath("$.categories[0].expenses").isEqualTo(100.0);
        report("2027-01").jsonPath("$.categories[0].expenses").isEqualTo(0)
                .jsonPath("$.balance").isEqualTo(0);
    }

    @Test
    void containsOnlyDataOfTheUser() {
        create(createCategory("Food", 100), "2026-12-31", -10);

        browsers.signedIn().get().uri("/reports/2026-12").exchange().expectBody()
                .jsonPath("$.expenses").isEqualTo(0)
                .jsonPath("$.categories").isEmpty();
    }

    private UUID createCategory(String name, Integer budget) {
        return browser.post().uri("/categories")
                .body(new CategoryResponse(null, name, "cash", "#00ff00",
                        budget == null ? null : BigDecimal.valueOf(budget)))
                .exchange().expectStatus().isCreated()
                .expectBody(CategoryResponse.class).returnResult().getResponseBody().id();
    }

    private void create(UUID category, String date, double amount) {
        browser.post().uri("/transactions")
                .body(Map.of("categoryId", category, "date", date, "amount", amount, "description", ""))
                .exchange().expectStatus().isCreated();
    }

    private RestTestClient.BodyContentSpec report(String month) {
        return browser.get().uri("/reports/{month}", month).exchange().expectStatus().isOk().expectBody();
    }
}
