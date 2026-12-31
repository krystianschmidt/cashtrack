package de.krystianschmidt.cashtrack.report;

import de.krystianschmidt.cashtrack.account.CurrentUser;
import de.krystianschmidt.cashtrack.category.CategoryResponse;
import java.math.BigDecimal;
import java.time.YearMonth;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.function.Function;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** What a user has earned and spent in a month. */
@RestController
@RequestMapping("/reports")
class ReportController {

    private static final String SUMS_BY_CATEGORY = """
            select c.*,
                   coalesce(sum(t.amount) filter (where t.amount > 0), 0) as income,
                   coalesce(-sum(t.amount) filter (where t.amount < 0), 0) as expenses
            from categories c
            left join transactions t on t.category_id = c.id and t.date between :firstDay and :lastDay
            where c.user_id = :userId
            group by c.id
            """;

    private final JdbcClient jdbc;

    ReportController(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    /** @param expenses as a positive number */
    record Report(BigDecimal income, BigDecimal expenses, BigDecimal balance, List<CategoryReport> categories) {
    }

    record CategoryReport(
            CategoryResponse category, BigDecimal income, BigDecimal expenses, boolean budgetExceeded) {
    }

    @GetMapping("/{month}")
    Report month(@AuthenticationPrincipal CurrentUser user, @PathVariable YearMonth month) {
        List<CategoryReport> categories = jdbc.sql(SUMS_BY_CATEGORY)
                .param("userId", user.id())
                .param("firstDay", month.atDay(1))
                .param("lastDay", month.atEndOfMonth())
                .query((row, number) -> {
                    CategoryResponse category = new CategoryResponse(
                            row.getObject("id", UUID.class), row.getString("name"), row.getString("icon"),
                            row.getString("color"), row.getBigDecimal("budget"));
                    BigDecimal expenses = row.getBigDecimal("expenses");
                    return new CategoryReport(category, row.getBigDecimal("income"), expenses,
                            category.budget() != null && expenses.compareTo(category.budget()) > 0);
                })
                .list().stream()
                .sorted(Comparator.comparing(CategoryReport::category, CategoryResponse.BY_NAME))
                .toList();
        BigDecimal income = sum(categories, CategoryReport::income);
        BigDecimal expenses = sum(categories, CategoryReport::expenses);
        return new Report(income, expenses, income.subtract(expenses), categories);
    }

    private static BigDecimal sum(List<CategoryReport> categories, Function<CategoryReport, BigDecimal> value) {
        return categories.stream().map(value).reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
